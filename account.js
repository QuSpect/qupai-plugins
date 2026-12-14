import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

export const origin = 'https://qupai.quspect.com'
// Keep the existing QuPai grant when a QuSpect DSH profile moves to QuPilot.
export const account = 'quspect/qupai'
const personalKey = /^qpk_[a-z2-7]{16}_[A-Za-z0-9_-]{43}$/
const deviceCode = /^[BCDFGHJKLMNPQRSTVWXZ]{4}-[BCDFGHJKLMNPQRSTVWXZ]{4}$/

// Only messages defined here may cross the command boundary. In particular, keep
// network error bodies, the polling handle, and any credential out of the session.
export class SignInError extends Error {}

function member(secret, expiresAt) {
  if (typeof secret !== 'string' || !personalKey.test(secret)) {
    throw new SignInError('QuPai did not provide a personal key. Run /qupilot login.')
  }
  if (expiresAt != null && !(Date.parse(expiresAt) > Date.now())) {
    throw new SignInError('QuPai authorization expired. Run /qupilot login.')
  }
  return { secret, expiresAt: expiresAt ?? null }
}

function cliPath() {
  if (process.env.QUPAI_CREDENTIALS) return process.env.QUPAI_CREDENTIALS
  const dir = process.platform === 'darwin' ? join(homedir(), 'Library', 'Application Support')
    : process.platform === 'win32' ? process.env.APPDATA
    : process.env.XDG_CONFIG_HOME || join(homedir(), '.config')
  if (dir) return join(dir, 'qupai', 'credentials.json')
}

function fingerprint(secret) {
  return createHash('sha256').update(secret).digest('hex')
}

// Read only after explicit selection. Bind the reference to the approved grant
// so replacing a CLI sign-in cannot silently switch the user's billing identity.
async function fromCLI() {
  let doc
  try {
    const path = cliPath()
    if (path && isAbsolute(path)) doc = JSON.parse(await readFile(path, 'utf8'))
  } catch { /* report no file contents or error details */ }
  if (doc?.kind !== 'browser' || doc.server !== origin) {
    throw new SignInError('No QuPai CLI browser sign-in for ' + origin + '. Run /qupilot login.')
  }
  // Go serializes the unset time.Time of a browser key as year 1.
  return member(doc.api_key, doc.expires_at === '0001-01-01T00:00:00Z' ? null : doc.expires_at)
}

export async function currentMember(credentials) {
  return memberFromRecord(await credentials.readRecord(account))
}

async function memberFromRecord(record) {
  if (!record) return
  const grant = record.payload
  if (record.kind === 'grant' && grant?.origin === origin) {
    if (grant.via === 'device') return member(grant.secret, grant.expiresAt)
    if (grant.via === 'cli') {
      const result = await fromCLI()
      if (fingerprint(result.secret) === grant.fingerprint) return result
    }
  }
  throw new SignInError('QuPai sign-in changed. Run /qupilot login or /qupilot login cli.')
}

async function post(path, body, signal) {
  const response = await fetch(origin + '/v1/cli/sign-ins' + path, {
    method: 'POST', redirect: 'error', cache: 'no-store',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
  })
  if (!response.ok) throw new SignInError('QuPai sign-in returned HTTP ' + response.status + '. Try again later.')
  return response.json()
}

// QuPai web handles the identity provider. startCLISignIn and pollCLISignIn
// exchange the member's explicit browser approval for a single personal key.
export async function authorize(session, sleep = delay) {
  const { signal } = session
  if (session.method === 'cli') {
    const { secret } = await fromCLI()
    return session.commit({ kind: 'grant', payload: { origin, via: 'cli', fingerprint: fingerprint(secret) } })
  }
  const request = await post('', { computer: 'QuPilot for DSH' }, signal)
  const { request_id, code, verification_url, interval, expires_in } = request
  if (typeof request_id !== 'string' || !request_id || typeof code !== 'string' || !deviceCode.test(code)
    || verification_url !== origin + '/device' || !Number.isSafeInteger(interval) || interval < 1
    || !Number.isSafeInteger(expires_in) || expires_in < 1) {
    throw new SignInError('Unexpected QuPai sign-in response. Check your connection and retry.')
  }
  const deadline = Date.now() + Math.min(expires_in, 600) * 1000
  session.notify({ message: 'Sign in to QuPai in your browser and approve QuPilot for DSH.', code, url: verification_url })
  let seconds = interval
  while (Date.now() + seconds * 1000 < deadline) {
    await sleep(seconds * 1000, undefined, { signal })
    signal.throwIfAborted()
    if (Date.now() >= deadline) break
    const result = await post('/token', { request_id }, signal)
    signal.throwIfAborted()
    if (result.status === 'pending') continue
    if (result.status === 'slow_down') {
      seconds = Math.max(seconds + 5, Number.isSafeInteger(result.interval) ? result.interval : 0)
      continue
    }
    if (result.status === 'approved' && !result.staff_session) {
      const grant = member(result.secret, result.api_key?.expires_at)
      return session.commit({ kind: 'grant', payload: { origin, via: 'device', ...grant } })
    }
    if (result.status === 'expired') break
    if (result.status === 'denied') throw new SignInError('QuPai sign-in denied. Run /qupilot login to try again.')
    throw new SignInError('Unexpected QuPai authorization. Run /qupilot login.')
  }
  throw new SignInError('QuPai sign-in expired. Run /qupilot login.')
}

export const flow = {
  key: account, label: 'QuPilot · QuPai',
  methods: [
    { id: 'device', label: 'Sign in with QuPai in your browser' },
    { id: 'cli', label: 'Use an existing QuPai CLI browser sign-in' },
  ],
  run: session => authorize(session),
}

// The optional display name is for the account panel only. Leave it blank
// when an older deployment has no profile endpoint, or the name is private.
export async function accountSummary(credentials, signal) {
  const record = await credentials.readRecord(account)
  const grant = await memberFromRecord(record)
  if (!grant) throw new SignInError('Sign in to QuPai with /qupilot login.')
  const result = { via: record.payload.via }
  if (grant.expiresAt) result.expiresAt = new Date(grant.expiresAt).toISOString()
  try {
    const response = await fetch(origin + '/v1/me', {
      method: 'GET', cache: 'no-store', redirect: 'error',
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + grant.secret },
      signal: AbortSignal.any([AbortSignal.timeout(3500), signal].filter(Boolean)),
    })
    if (response.ok) {
      const name = (await response.json())?.user?.display_name
      if (typeof name === 'string' && name.trim() && name.length <= 64 &&
          !/[@\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|qpk_|Bearer |https?:/i.test(name)) {
        result.displayName = name.trim()
      }
    }
  } catch { /* A profile label is optional and never required for a simulation. */ }
  signal?.throwIfAborted()
  if ((await currentMember(credentials))?.secret !== grant.secret) {
    throw new SignInError('QuPai sign-in changed. Check /qupilot status.')
  }
  return result
}
