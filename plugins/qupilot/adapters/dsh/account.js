import { account, authorize as grant, currentMember, grantSource, origin, SignInError } from '../../shared/account.js'

export const authorize = (session, sleep) => grant(session, sleep, 'QuPilot for DSH')

export const flow = {
  key: account, label: 'QuPilot · QuPai',
  methods: [
    { id: 'device', label: 'Sign in with QuPai in your browser' },
    { id: 'code', label: 'Sign in with a code in any browser' },
    { id: 'sso', label: 'Sign in through the platform that provides QuPilot' },
    { id: 'cli', label: 'Use an existing QuPai CLI browser sign-in' },
  ],
  run: session => authorize(session),
}

// The optional display name is for the account panel only. Leave it blank
// when an older deployment has no profile endpoint, or the name is private.
export async function accountSummary(credentials, signal) {
  const via = await grantSource(credentials)
  const grant = await currentMember(credentials)
  if (!grant) throw new SignInError('Sign in to QuPai with /qupilot login.')
  const result = { via }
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
