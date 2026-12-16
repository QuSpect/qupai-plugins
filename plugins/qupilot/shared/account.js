import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { browserMayReturn, listenForBrowser } from './browser.js'

export const origin = 'https://qupai.quspect.com'
// Keep the existing QuPai grant when a QuSpect DSH profile moves to QuPilot.
export const account = 'quspect/qupai'
const personalKey = /^qpk_[a-z2-7]{16}_[A-Za-z0-9_-]{43}$/
const deviceCode = /^[BCDFGHJKLMNPQRSTVWXZ]{4}-[BCDFGHJKLMNPQRSTVWXZ]{4}$/

// Only messages defined here may cross the command boundary. In particular, keep
// network error bodies, the polling handle, and any credential out of the session.
export class QuPilotError extends Error {}
export class SignInError extends QuPilotError {
  constructor(message, requiresLogin = false) {
    super(message)
    this.requiresLogin = requiresLogin
  }
}

function member(secret, expiresAt) {
  if (typeof secret !== 'string' || !personalKey.test(secret)) {
    throw new SignInError('QuPai did not provide a personal key.', true)
  }
  if (expiresAt != null && !(Date.parse(expiresAt) > Date.now())) {
    throw new SignInError('QuPai authorization expired.', true)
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
    throw new SignInError('No QuPai CLI browser sign-in for ' + origin + '.', true)
  }
  // Go serializes the unset time.Time of a browser key as year 1.
  return member(doc.api_key, doc.expires_at === '0001-01-01T00:00:00Z' ? null : doc.expires_at)
}

// A host operator may supply a personal key through the environment instead of
// an interactive sign-in. A sign-in made in this client always comes first, and
// a key issued by another QuPai platform is never sent to this origin.
function fromEnvironment(env = process.env) {
  const secret = env.QUPAI_API_KEY?.trim()
  if (!secret) return
  if (env.QUPAI_SERVER) {
    let server
    try { server = new URL(env.QUPAI_SERVER).origin } catch { /* reported below */ }
    if (server !== origin) throw new SignInError('QUPAI_API_KEY is for another QuPai platform (QUPAI_SERVER).')
  }
  if (!personalKey.test(secret)) throw new SignInError('QUPAI_API_KEY is not a QuPai personal key.')
  return { secret, expiresAt: null }
}

// A platform that embeds QuPilot, one instance per user, may sign its user in to
// QuPai itself (QuPai's partner sign-in). It gives the instance an endpoint and a
// token of that user's own; the endpoint signs a ticket for the sign-in's code.
const ticketShape = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
export function partnerSSO(env = process.env) {
  const address = env.QUPILOT_SSO_URL?.trim(), token = env.QUPILOT_SSO_TOKEN?.trim()
  if (!address && !token) return
  let url
  try { url = new URL(address) } catch { /* reported below */ }
  const local = url && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (!url || !token || url.username || url.password || !(url.protocol === 'https:' || (url.protocol === 'http:' && local))) {
    throw new SignInError('SSO is not set up correctly: QUPILOT_SSO_URL must be an https address, with QUPILOT_SSO_TOKEN.')
  }
  const name = env.QUPILOT_SSO_NAME?.trim()
  return { url: url.href, token, name: name && name.length <= 40 && !/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(name) ? name : undefined }
}

// The code goes from this instance to the platform with the user's own token, never
// through a link: the ticket vouches that this user started this sign-in.
async function ticketFor(sso, code, signal) {
  let response
  try {
    response = await fetch(sso.url, {
      method: 'POST', redirect: 'error', cache: 'no-store',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: 'Bearer ' + sso.token },
      body: JSON.stringify({ code }), signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    })
  } catch {
    signal.throwIfAborted()
    throw new SignInError('SSO is unavailable. Try again later.')
  }
  if (!response.ok) throw new SignInError('SSO returned HTTP ' + response.status + '. Try again later.')
  const ticket = (await response.json().catch(() => undefined))?.ticket
  if (typeof ticket !== 'string' || ticket.length > 8192 || !ticketShape.test(ticket)) {
    throw new SignInError('SSO returned no ticket. Contact the platform that provides QuPilot.')
  }
  return ticket
}

// 'device', 'sso' or 'cli' for a sign-in made in this client, 'env' for QUPAI_API_KEY.
export async function grantSource(credentials) {
  const record = await credentials.readRecord(account)
  if (record) return record.payload?.via
  return process.env.QUPAI_API_KEY?.trim() ? 'env' : undefined
}

export async function currentMember(credentials) {
  const record = await credentials.readRecord(account)
  return record ? memberFromRecord(record) : fromEnvironment()
}

export async function memberFromRecord(record) {
  if (!record) return
  const grant = record.payload
  if (record.kind === 'grant' && grant?.origin === origin) {
    if (grant.via === 'device' || grant.via === 'sso') return member(grant.secret, grant.expiresAt)
    if (grant.via === 'cli') {
      const result = await fromCLI()
      if (fingerprint(result.secret) === grant.fingerprint) return result
    }
  }
  throw new SignInError('QuPai sign-in changed.', true)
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
//
// 'device' asks for no typed code where the browser can come back to this computer:
// the notice carries `open`, the page with its request, and Authorize there sends the
// browser here with a one-time confirmation. Until QuPai sees it, the sign-in stays
// pending, so a link someone else sends signs nobody in. The code in the notice works
// for the same sign-in from any other browser. 'code' takes the typed code only.
export async function authorize(session, sleep = delay, computer = 'QuPilot') {
  const { signal } = session
  if (session.method === 'cli') {
    const { secret } = await fromCLI()
    return session.commit({ kind: 'grant', payload: { origin, via: 'cli', fingerprint: fingerprint(secret) } })
  }
  const sso = session.method === 'sso' ? partnerSSO() : undefined
  if (session.method === 'sso' && !sso) throw new SignInError('SSO is not set up here.')
  // No port to listen on leaves the typed code.
  const back = session.method === 'device' && browserMayReturn() ? await listenForBrowser().catch(() => undefined) : undefined
  try { return await approve(session, sleep, computer, sso, back) }
  finally { back?.close() }
}

async function approve(session, sleep, computer, sso, back) {
  const { signal } = session
  const request = await post('', { computer, ...(back && { callback_port: back.port }) }, signal)
  const { request_id, code, verification_url, interval, expires_in } = request
  if (typeof request_id !== 'string' || !request_id || typeof code !== 'string' || !deviceCode.test(code)
    || verification_url !== origin + '/device' || !Number.isSafeInteger(interval) || interval < 1
    || !Number.isSafeInteger(expires_in) || expires_in < 1) {
    throw new SignInError('Unexpected QuPai sign-in response. Check your connection and retry.')
  }
  const deadline = Date.now() + Math.min(expires_in, 600) * 1000
  if (sso) {
    const ticket = await ticketFor(sso, code, signal)
    session.notify({ message: 'Authorize ' + computer + ' in QuPai.', url: origin + '/sso/enter?ticket=' + ticket })
  } else {
    session.notify({ message: 'Sign in to QuPai in your browser and authorize ' + computer + '.', code, url: verification_url,
      ...(back && { open: verification_url + '?request=' + code }) })
  }
  let seconds = interval
  while (Date.now() + seconds * 1000 < deadline) {
    const visit = await waitOrVisit(seconds * 1000, sleep, signal, back)
    let connected = false
    try {
      signal.throwIfAborted()
      if (Date.now() >= deadline) break
      const result = await post('/token', { request_id, ...(visit && { confirm: visit.confirm }) }, signal)
      signal.throwIfAborted()
      if (result.status === 'pending') continue
      if (result.status === 'slow_down') {
        seconds = Math.max(seconds + 5, Number.isSafeInteger(result.interval) ? result.interval : 0)
        continue
      }
      if (result.status === 'approved' && !result.staff_session) {
        const grant = member(result.secret, result.api_key?.expires_at)
        const saved = await session.commit({ kind: 'grant', payload: { origin, via: sso ? 'sso' : 'device', ...grant } })
        connected = true
        return saved
      }
      if (result.status === 'expired') break
      if (result.status === 'denied') throw new SignInError('QuPai sign-in denied.', true)
      throw new SignInError('Unexpected QuPai authorization.', true)
    } finally { visit?.answer(connected) }
  }
  throw new SignInError('QuPai sign-in expired.', true)
}

// The next poll's time, or the browser that came back before it.
async function waitOrVisit(ms, sleep, signal, back) {
  if (!back) return void await sleep(ms, undefined, { signal })
  const rest = new AbortController()
  const waited = sleep(ms, undefined, { signal: AbortSignal.any([signal, rest.signal]) }).then(() => undefined)
  waited.catch(() => {}) // left behind when the browser came first
  try { return await Promise.race([waited, back.next()]) }
  finally { rest.abort(); back.rest() }
}
