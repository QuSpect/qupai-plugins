import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { install } from '../adapters/dsh/install.js'
import manifest from '../package.json' with { type: 'json' }

const target = manifest.name + '@' + manifest.version
const oldPlugin = '@quspect/dsh-quspect'
const preview = '@qupai/dsh-qupilot'

function fixture(t, previous) {
  const home = mkdtempSync(join(tmpdir(), 'QuPilot profile '))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const dir = join(home, 'profiles/web')
  const file = join(dir, 'package.json')
  const archive = join(home, 'previous plugin.tgz')
  const calls = []
  const put = (path, data) => {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, JSON.stringify(data))
  }
  function record(name) {
    const dependencies = { other: '1.0.0' }
    const bundles = ['other']
    if (name) {
      dependencies[name] = name === manifest.name ? manifest.version : 'file:' + archive
      bundles.push(name)
      put(join(dir, 'node_modules', name, 'package.json'), { name, version: manifest.version })
    }
    put(file, { dependencies, dsh: { profile: { bundles } } })
  }
  if (previous) {
    writeFileSync(archive, 'previous release')
    record(previous)
  }
  function command(verb, spec) {
    calls.push([verb, spec])
    if (verb === 'remove') record(null)
    else if (spec === target) record(manifest.name)
    else if (spec === archive) record(previous)
    else assert.fail('unexpected dependency')
  }
  const run = (action, invoke = command) => install(action, home, invoke)
  return { file, archive, calls, run, command }
}

test('fresh install and update both request the package version npx selected', t => {
  const fx = fixture(t)
  assert.equal(fx.run('install'), manifest.version)
  assert.equal(fx.run('install'), manifest.version)
  assert.deepEqual(fx.calls, [['add', target], ['add', target]])
  const saved = JSON.parse(readFileSync(fx.file, 'utf8'))
  assert.deepEqual(saved.dsh.profile.bundles, ['other', manifest.name])
})

for (const prior of [oldPlugin, preview]) {
  test('the user must explicitly migrate ' + prior, t => {
    const fx = fixture(t, prior)
    const previous = readFileSync(fx.file)
    assert.throws(() => fx.run('install'), /migrate/)
    assert.deepEqual(readFileSync(fx.file), previous)
    assert.deepEqual(fx.calls, [])
    assert.equal(fx.run('migrate'), manifest.version)
    assert.deepEqual(fx.calls, [['remove', prior], ['add', target]])
    assert.ok(existsSync(fx.archive))
  })
}

test('refuse an unavailable rollback archive before modifying the profile', t => {
  const fx = fixture(t, preview)
  rmSync(fx.archive)
  assert.throws(() => fx.run('migrate'), /Restore the original/)
  assert.deepEqual(fx.calls, [])
})

test('restore the local plugin after a package manager error during migration', t => {
  const fx = fixture(t, oldPlugin)
  const original = readFileSync(fx.file)
  assert.throws(() => fx.run('migrate', (verb, spec) => {
    fx.command(verb, spec)
    if (spec === target) throw new Error('add failed after changes')
  }), /has been restored/)
  assert.deepEqual(readFileSync(fx.file), original)
  assert.deepEqual(fx.calls, [['remove', oldPlugin], ['add', target], ['remove', manifest.name], ['add', fx.archive]])
})

test('invalid actions and migration without a previous plugin do nothing', t => {
  const fx = fixture(t)
  assert.throws(() => fx.run('migrate'), /No legacy/)
  assert.throws(() => fx.run('unknown'), /Use qupilot/)
  assert.deepEqual(fx.calls, [])
})
