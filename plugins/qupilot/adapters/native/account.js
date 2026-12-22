import { authorize, grantSource } from '../../shared/account.js'
import { questions } from '../../shared/questions.js'
import { browserHere, openBrowser } from '../../shared/browser.js'
import { grants } from './storage.js'
import { clientLabel, loginHelp, remote, safeReason } from './session.js'

// Only the human's terminal sees the device code. The stdio MCP process never
// initiates authorization or returns credential material to a model.
export async function manageAccount(action, target, {
  cli = false, terminal = process.stdin.isTTY && process.stderr.isTTY,
  credentials = grants(target), signal = new AbortController().signal,
  notify = message => console.error(message), here = browserHere(), open = openBrowser,
} = {}) {
  const label = clientLabel(target)
  if (action === 'logout') {
    credentials.clear()
    return 'Disconnected ' + label + ' locally. Revoke personal keys in QuPai account settings if needed. Other sign-ins are unchanged.'
      + (await grantSource(credentials) === 'env' ? ' QUPAI_API_KEY is set here: a client started with it stays connected until it is unset.' : '')
  }
  if (action === 'login') {
    if (!cli && !terminal) throw new Error('Run QuPilot login in an interactive terminal to approve the sign-in privately.')
    try {
      await authorize({
        signal, method: cli ? 'cli' : here ? 'device' : 'code',
        async notify({ url, code, open: page }) {
          if (page && await open(page)) {
            notify('Your browser is opening: press Authorize there to connect QuPilot for ' + label + '.\n\n'
              + 'No browser here? On any computer, open ' + url + ' and enter the code ' + code + '\n')
          } else notify('Open ' + url + ' and authorize QuPilot for ' + label + '. Enter the code ' + code)
        },
        commit(record) {
          signal.throwIfAborted()
          credentials.commit(record)
        },
      }, undefined, 'QuPilot for ' + label)
    } catch (error) {
      if (signal.aborted) throw new Error('Sign-in cancelled.')
      throw new Error(safeReason(error, target))
    }
  } else if (action !== 'status') throw new Error('Unknown account action.')
  const session = remote(target, credentials)
  try {
    const catalog = await session.catalog()
    if (!catalog) return label + ' is signed out. QuSpect still runs locally without a sign-in. ' + loginHelp(target)
    return label + ' · QuPai connected · ' + catalog.size + ' QuSpect tools.'
      + (await grantSource(credentials) === 'env' ? ' Connected by QUPAI_API_KEY.' : '')
      + (action === 'login' ? ' Refresh the plugin or start a new session.\n\nTry asking:\n' + questions.map(item => '  · ' + item.en + '\n    ' + item.why.en).join('\n') : '')
  } catch (error) {
    throw new Error((action === 'login' ? 'Sign-in saved. ' : '') + safeReason(error, target))
  } finally { session.reset() }
}
