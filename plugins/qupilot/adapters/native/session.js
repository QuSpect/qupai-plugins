import { currentMember, QuPilotError } from '../../shared/account.js'
import { connect } from '../../shared/quspect.js'
import { checkTarget } from './storage.js'
import manifest from '../../package.json' with { type: 'json' }

export const clientLabel = target => checkTarget(target) === 'codex' ? 'Codex' : 'Claude Code'
export const loginCommand = target => 'npx ' + manifest.name + '@' + manifest.version + ' login ' + checkTarget(target)
export const loginHelp = target => 'Sign in with QuPai in your own terminal: ' + loginCommand(target)
  + '. Then refresh the plugin or start a new session. Never share a key or code in chat.'
// Signed out is a working state: QuSpect runs on the user's machine without QuPai.
export const signedOutHelp = target => 'QuPai is not connected, so the hosted QuSpect tools are unavailable. '
  + 'Continue locally: read the sandbox-sdk skill, run QuSpect on this machine and draw its files with show_result. '
  + 'Only emulating a chip, running on a real one, or a machine that cannot run QuSpect needs QuPai: '
  + loginHelp(target)

export function safeReason(error, target) {
  if (!(error instanceof QuPilotError)) return 'QuSpect is unavailable. Check your connection and the QuPilot account.'
  return error.message + (error.requiresLogin ? ' ' + loginHelp(target) : '')
}

// Neither a terminal command nor a different client can lend a credential to
// a running tool. Re-read the selected grant before discovery and before calls.
export function remote(target, credentials) {
  let active
  function reset() {
    const previous = active
    active = undefined
    previous?.controller.abort()
  }
  async function refreshGrant() {
    // A filesystem notification can arrive after the host has already used
    // the new grant. Never abort a call started with that same credential.
    const entry = active
    if (!entry) return
    const grant = await currentMember(credentials).catch(() => undefined)
    if (active === entry && entry.secret !== grant?.secret) reset()
  }
  async function catalog() {
    const grant = await currentMember(credentials)
    if (!grant) { reset(); return }
    if (active && active.secret !== grant.secret) reset()
    if (!active) {
      const controller = new AbortController()
      const invalidate = () => { if (active?.controller === controller) reset() }
      const pending = connect({
        credentials, secret: grant.secret, signal: controller.signal, invalidate,
        loginHint: loginHelp(target), clientName: 'QuPilot-' + clientLabel(target).replaceAll(' ', ''),
      }).catch(error => { invalidate(); throw error })
      active = { secret: grant.secret, controller, pending }
    }
    const entry = active
    const session = await entry.pending
    entry.controller.signal.throwIfAborted()
    return session.catalog
  }
  return { catalog, reset, refreshGrant }
}
