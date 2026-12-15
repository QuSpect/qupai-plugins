#!/usr/bin/env node
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import manifest from '../package.json' with { type: 'json' }
import { install as installDsh } from '../adapters/dsh/install.js'
import { codex } from '../adapters/codex/index.js'
import { claude } from '../adapters/claude/index.js'
import { installNative } from '../adapters/native/install.js'
import { clientLabel, loginCommand } from '../adapters/native/session.js'
import { manageAccount } from '../adapters/native/account.js'

const help = [
  'QuPilot ' + manifest.version + ' · QuSpect for DSH Web, Codex and Claude Code',
  '  install [dsh|codex|claude]   Install or update one client (default: dsh).',
  '  migrate [dsh]               Replace a local DSH preview and retain its sign-in.',
  '  login codex|claude [--cli]  Approve in QuPai or explicitly reuse a QuPai CLI sign-in.',
  '  status codex|claude         Check authorization and QuSpect tool discovery.',
  '  logout codex|claude         Disconnect only the chosen client locally.',
  'Stop DSH Web before changing its profile. In DSH use /qupilot login, status or logout.',
].join('\n')

export function parse(args) {
  const [action, target, flag] = args
  if (!args.length || (args.length === 1 && ['help', '--help', '-h'].includes(action))) return { help }
  if (args.length === 1 && action === '--version') return { help: manifest.version }
  if (['install', 'migrate'].includes(action) && args.length <= 2) {
    if (args.length === 1 || target === 'dsh') return { action, target: 'dsh' }
    if (action === 'install' && ['codex', 'claude'].includes(target)) return { action, target }
  }
  if (['login', 'status', 'logout'].includes(action) && ['codex', 'claude'].includes(target)
    && (args.length === 2 || (action === 'login' && args.length === 3 && flag === '--cli'))) {
    return { action, target, cli: flag === '--cli' }
  }
  throw new Error('Invalid command or client. Run qupilot --help.')
}

export async function main(args) {
  const { help, action, target, cli } = parse(args)
  if (help) return help
  if (target === 'dsh') {
    const version = installDsh(action)
    return 'QuPilot ' + version + ' installed. Start dsh web and open QuPilot to connect to QuPai.'
  }
  if (action === 'install') {
    const version = installNative(target === 'codex' ? codex : claude)
    return 'QuPilot ' + version + ' installed for ' + clientLabel(target)
      + '. Start a new session. To sign in, run:\n' + loginCommand(target)
  }
  const controller = new AbortController()
  const cancel = () => controller.abort()
  process.once('SIGINT', cancel)
  try { return await manageAccount(action, target, { cli, signal: controller.signal }) }
  finally { process.off('SIGINT', cancel) }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(await main(process.argv.slice(2))) }
  catch (error) {
    const message = error.code ? 'Local operation failed (' + error.code + ').'
      : error instanceof SyntaxError ? 'Invalid local configuration.' : error.message
    console.error('QuPilot: ' + message)
    process.exitCode = 1
  }
}
