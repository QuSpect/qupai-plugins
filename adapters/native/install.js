import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync,
  readdirSync, realpathSync, renameSync, rmSync, writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import manifest from '../../package.json' with { type: 'json' }
import { privateFolder } from './storage.js'
import { clientLabel, loginHelp } from './session.js'

const source = fileURLToPath(new URL('../../', import.meta.url))
const market = 'quspect-local'
const plugin = {
  name: 'qupilot', version: manifest.version, author: { name: 'QuSpect' },
  description: 'Quantum circuit design, simulation and optimization with QuSpect. Runs locally without a sign-in and adds hosted tools on QuPai.',
}
const id = plugin.name + '@' + market
const marker = '.qupilot-managed.json'

function runner(target, cwd) {
  return (...args) => {
    const result = spawnSync(target, ['plugin', ...args, '--json'], {
      shell: false, windowsHide: true, encoding: 'utf8', timeout: 60000, cwd,
      stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 16 * 1024 * 1024,
    })
    if (result.error?.code === 'ENOENT') throw new Error('Install ' + clientLabel(target) + ' and make its CLI available on PATH.')
    // CLI listings may contain other plugins' private configuration. Never
    // reproduce their stdout/stderr in a QuPilot diagnostic.
    if (result.status === 0) {
      try { return JSON.parse(result.stdout) } catch { /* some CLIs prefix the final response */ }
      try { return JSON.parse(result.stdout.trim().split('\n').at(-1)) } catch { /* report only the command */ }
    }
    throw new Error(target + ' plugin ' + args.slice(0, args[0] === 'marketplace' ? 2 : 1).join(' ')
      + ' failed. Check the CLI version and local plugin policies.')
  }
}

function digest(dir) {
  const hash = createHash('sha256')
  for (const path of readdirSync(dir, { recursive: true }).sort()) {
    if (path === marker) continue
    const file = join(dir, path)
    const info = lstatSync(file)
    if (info.isDirectory()) continue
    if (!info.isFile()) throw new Error('Unexpected file in QuPilot installation.')
    hash.update(JSON.stringify([path, info.size])).update(readFileSync(file))
  }
  return hash.digest('hex')
}

function verifyOwnership(dir, target) {
  const path = join(dir, marker)
  if (!lstatSync(dir).isDirectory() || !existsSync(path) || !lstatSync(path).isFile()) {
    throw new Error('Destination is not a managed QuPilot directory. No changes made.')
  }
  const saved = JSON.parse(readFileSync(path, 'utf8'))
  if (saved.target !== target || saved.digest !== digest(dir)) {
    throw new Error('The local QuPilot marketplace has custom changes. Back them up before updating.')
  }
}

export function materialize(adapter, dir) {
  const root = join(dir, 'plugins/qupilot')
  const put = (path, value) => {
    mkdirSync(join(path, '..'), { recursive: true })
    writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n')
  }
  for (const [path, data] of Object.entries(adapter.files({ market, plugin }))) put(join(dir, path), data)
  const guide = readFileSync(join(source, 'prompts/qupilot.md'), 'utf8').trim()
  const instructions = [guide, adapter.guidance, 'When signed out, run QuSpect locally as the sandbox-sdk skill '
    + 'describes. For the hosted tools, ask the user to run the login command themselves. '
    + loginHelp(adapter.id)].join('\n\n')
  put(join(root, 'instructions.md'), instructions + '\n')
  for (const path of ['LICENSE', 'NOTICE', 'dist/THIRD-PARTY-NOTICES.txt', 'dist/qupilot-mcp.cjs']) {
    copyFileSync(join(source, path), join(root, path.replace('dist/', '')))
  }
  const skills = join(root, 'skills')
  cpSync(join(source, 'skills'), skills, { recursive: true, filter: file => {
    const stat = lstatSync(file)
    return stat.isDirectory() || (stat.isFile() && /\.(md|yaml)$/.test(file))
  } })
  for (const skill of readdirSync(skills)) {
    const file = join(skills, skill, 'SKILL.md')
    const body = readFileSync(file, 'utf8')
    const frontmatter = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(body)?.[0]
    if (!frontmatter) throw new Error('Missing skill metadata for ' + skill)
    // Clients with limited support for MCP instructions still see the guide.
    put(file, frontmatter + '\n' + instructions + '\n' + body.slice(frontmatter.length))
  }
  put(join(dir, marker), { target: adapter.id, digest: digest(dir) })
}

// The marketplace must outlive the npx cache. Stage a full replacement and
// roll back our own files if the host fails. Never edit host settings by hand.
export function installNative(adapter, { home, invoke } = {}) {
  const base = privateFolder('marketplaces', home)
  const dest = join(base, adapter.id)
  const run = invoke ?? runner(adapter.id, base)
  const registered = adapter.source(run, market)
  const exists = existsSync(dest)
  if (exists) verifyOwnership(dest, adapter.id)
  if (registered !== undefined && (!registered || !exists || realpathSync(registered) !== realpathSync(dest))) {
    throw new Error('A different marketplace already uses ' + market + '. No changes made.')
  }
  const previous = registered && adapter.installed(run, market, id)
  if (previous && !previous.enabled) throw new Error('QuPilot is disabled. Enable it in ' + clientLabel(adapter.id) + ' before updating.')
  const tmp = mkdtempSync(join(base, '.prepare-'))
  const staged = join(tmp, 'new')
  const backup = join(tmp, 'old')
  let swapped = false, added = false, installed = false, verified = false
  try {
    materialize(adapter, staged)
    if (exists) renameSync(dest, backup)
    renameSync(staged, dest)
    swapped = true
    if (!registered) {
      adapter.register(run, dest)
      added = true
      if (realpathSync(adapter.source(run, market)) !== realpathSync(dest)) throw new Error('The client selected another marketplace.')
    }
    adapter.install(run, id, previous)
    installed = true
    const current = adapter.installed(run, market, id)
    if (!current?.enabled || (current.folderVersion ?? current.version) !== plugin.version) {
      throw new Error('The host did not enable the requested version of QuPilot.')
    }
    verified = true
  } catch (error) {
    try {
      if (installed && !previous) adapter.remove(run, id)
      if (added) adapter.unregister(run, market)
      if (swapped) renameSync(dest, staged)
      if (existsSync(backup)) renameSync(backup, dest)
      if (installed && previous) adapter.install(run, id, previous)
    } catch {
      throw new Error('The plugin manager could not roll back completely. Inspect ' + base + ' and ' + id + '.')
    }
    throw error
  } finally {
    // If a rollback failed, preserve the last working copy for recovery.
    if (verified || !existsSync(backup)) {
      rmSync(tmp, { recursive: true, force: true })
    }
  }
  return plugin.version
}
