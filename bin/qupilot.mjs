#!/usr/bin/env node
// Install the same version that npx selected, through DSH's own plugin manager.
// Do not copy credentials or link DSH to the temporary npx cache.
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import manifest from '../package.json' with { type: 'json' }

const legacyPackages = ['@quspect/dsh-quspect', '@qupai/dsh-qupilot']
const { name, version } = manifest
const target = name + '@' + version
const json = file => JSON.parse(readFileSync(file, 'utf8'))

function home() {
  const path = process.env.DSH_HOME?.trim() || '~/.dsh'
  return resolve(path === '~' || path.startsWith('~/') ? join(homedir(), path.slice(1)) : path)
}

function profile(directory) {
  try { return json(join(directory, 'package.json')) }
  catch (error) {
    if (error.code === 'ENOENT') return {}
    throw new Error('Cannot read the DSH Web profile manifest.')
  }
}

function dsh(...args) {
  const result = spawnSync('dsh', ['plugin', '--profile', 'web', ...args], {
    stdio: 'inherit', shell: false, windowsHide: true,
  })
  if (result.error?.code === 'ENOENT') throw new Error('Install DeepSeek Harness and make dsh available on PATH.')
  if (result.status !== 0) throw new Error('DSH could not ' + args[0] + ' the package. Review its output above.')
}

function migration(action, dir, before) {
  const deps = before.dependencies ?? {}
  const found = legacyPackages.filter(id => Object.hasOwn(deps, id))
  if (action === 'install') {
    if (found.length) throw new Error('An earlier plugin is installed. Stop DSH Web and run qupilot migrate to replace it.')
    return
  }
  if (action !== 'migrate') throw new Error('Use qupilot install or qupilot migrate.')
  if (!found.length) throw new Error('No legacy installation found. Use qupilot install.')
  const id = found[0]
  const spec = deps[id]
  if (found.length !== 1 || deps[name] || !spec.startsWith('file:') || !spec.endsWith('.tgz') ||
      before.dsh?.profile?.bundles?.filter(n => n === id).length !== 1) {
    throw new Error('Migration requires exactly one active legacy plugin installed from a local archive.')
  }
  const archive = resolve(dir, spec.slice(5))
  try {
    if (!statSync(archive).isFile()) throw new Error()
  } catch { throw new Error('Restore the original plugin archive before migrating. No change made.') }
  return { id, archive }
}

export function install(action, base = home(), invoke = dsh) {
  const dir = join(base, 'profiles', 'web')
  const prior = migration(action, dir, profile(dir))
  if (prior) invoke('remove', prior.id)
  try {
    invoke('add', target)
    const current = profile(dir)
    const installed = json(join(dir, 'node_modules', name, 'package.json'))
    const enabled = current.dsh?.profile?.bundles ?? []
    if (installed.name !== name || installed.version !== version || !current.dependencies?.[name] ||
        enabled.filter(n => n === name).length !== 1 ||
        legacyPackages.some(id => current.dependencies[id] || enabled.includes(id))) {
      throw new Error('The QuPilot profile did not pass verification.')
    }
  } catch (error) {
    if (!prior) throw error
    try {
      if (profile(dir).dependencies?.[name]) invoke('remove', name)
      invoke('add', prior.archive)
      const restored = profile(dir)
      if (!restored.dependencies?.[prior.id] || !restored.dsh?.profile?.bundles?.includes(prior.id)) throw new Error()
    } catch {
      throw new Error('Migration failed and the old plugin could not be restored. Reinstall the original archive.')
    }
    throw new Error('Migration failed. The original plugin has been restored.')
  }
  return version
}

function main(args) {
  if (args.length === 1 && args[0] === '--version') return console.log(version)
  if (!args.length || (args.length === 1 && ['help', '--help', '-h'].includes(args[0]))) {
    console.log('QuPilot ' + version + ' for DSH Web\n  install     Add or update QuPilot from the registry.\n  migrate     Replace a local QuSpect or QuPilot preview, retaining the QuPai grant.\nStop DSH Web before changing the profile.')
    return
  }
  if (args.length !== 1) throw new Error('Use qupilot install or qupilot migrate.')
  console.log('QuPilot ' + install(args[0]) + ' installed. Start dsh web and open QuPilot to connect to QuPai.')
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)) }
  catch (error) {
    console.error('QuPilot: ' + (error.code ? 'Local operation failed (' + error.code + ').' : error.message))
    process.exitCode = 1
  }
}
