import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { parse } from '../bin/qupilot.mjs'
import { materialize, installNative } from '../adapters/native/install.js'
import { claude } from '../adapters/claude/index.js'
import { codex } from '../adapters/codex/index.js'
import { privateFolder } from '../adapters/native/storage.js'
import manifest from '../package.json' with { type: 'json' }

const read = path => readFileSync(path, 'utf8')
const json = path => JSON.parse(read(path))
function temp(t) {
  const home = mkdtempSync(join(tmpdir(), 'QuPilot test 用户 '))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  return home
}

test('only three clients are accepted and existing DSH commands keep working', () => {
  for (const action of ['install', 'migrate']) {
    assert.deepEqual(parse([action]), { action, target: 'dsh' })
    assert.deepEqual(parse([action, 'dsh']), parse([action]))
  }
  for (const target of ['codex', 'claude']) {
    assert.deepEqual(parse(['install', target]), { action: 'install', target })
    assert.equal(parse(['login', target, '--cli']).cli, true)
    for (const command of ['login', 'logout', 'status']) assert.equal(parse([command, target]).cli, false)
  }
  for (const args of [['install', ''], ['install', 'other'], ['install','codex','claude'], ['install','--all'],
    ['migrate','claude'], ['login'], ['login','dsh'], ['status','codex','--cli'],
    ['install','../..'], ['login','claude','--key'], ['unknown']]) assert.throws(() => parse(args))
})

test('the shared prompt and skills do not assume a DSH command or a prefixed remote tool', () => {
  const files = readdirSync('skills', { recursive: true }).filter(file => file.endsWith('.md'))
  const common = ['prompts/qupilot.md', ...files.map(file => join('skills', file))]
  for (const file of common) {
    assert.doesNotMatch(read(file), /mcp__quspect__|\/qupilot login|\bdsh\b|`present`/i, file)
  }
  assert.match(read('adapters/dsh/prompt.md'), /mcp__quspect__load_tools/)
})

for (const host of [codex, claude]) {
  test(host.id + ' produces a native plugin with its own manifest and eight usable skills', t => {
    const home = temp(t)
    materialize(host, home)
    const root = join(home, 'plugins/qupilot')
    const cx = host === codex
    const meta = json(join(root, cx ? 'plugin.json' : '.claude-plugin/plugin.json'))
    assert.equal(meta.name, 'qupilot')
    assert.equal(meta.version, manifest.version)
    const market = json(join(home, cx ? '.agents/plugins/marketplace.json' : '.claude-plugin/marketplace.json'))
    assert.equal(market.name, 'quspect-local')
    assert.equal(market.plugins.length, 1)
    const mcp = json(join(root, cx ? 'mcp.json' : '.mcp.json'))
    assert.equal(existsSync(join(root, cx ? '.mcp.json' : 'mcp.json')), false)
    if (cx) assert.match(mcp.$schema, /1\.0\.0\/mcp\.schema\.json$/)
    assert.deepEqual(Object.keys(mcp.mcpServers), ['quspect'])
    const spec = mcp.mcpServers.quspect
    assert.equal(spec.command, 'node')
    assert.equal(spec.args[1], host.id)
    assert.match(spec.args[0], cx ? /^\$\{PLUGIN_ROOT\}/ : /^\$\{CLAUDE_PLUGIN_ROOT\}/)
    assert.doesNotMatch(JSON.stringify(mcp), /qpk_|Bearer|Authorization|_npx|\/Users\//)
    assert.ok(read(join(root, 'THIRD-PARTY-NOTICES.txt')).includes('@modelcontextprotocol/server'))
    const skills = readdirSync(join(root, 'skills'))
    assert.equal(skills.length, 8)
    assert.equal(readdirSync(join(root, 'skills/algorithm-index/references')).filter(p => p.endsWith('.md')).length, 74)
    assert.equal(read(join(root, 'skills/real-chips/scripts/rank_chips.py')), read('skills/real-chips/scripts/rank_chips.py'))
    for (const skill of skills) {
      const text = read(join(root, 'skills', skill, 'SKILL.md'))
      assert.ok(text.startsWith('---\nname: ' + skill + '\n'))
      assert.ok(text.includes('login ' + host.id))
      assert.match(text, /QuPilot is the quantum computing assistant/)
      assert.doesNotMatch(text, /mcp__quspect__load_tools|\/qupilot login|\bDSH\b/)
    }
  })

  test(host.id + ' standalone stdio process starts with only its plugin files and a clean home', async t => {
    const home = temp(t)
    const source = join(home, 'source')
    materialize(host, source)
    const cwd = join(source, 'plugins/qupilot')
    const transport = new StdioClientTransport({
      command: process.execPath, args: [join(cwd, 'qupilot-mcp.cjs'), host.id], cwd,
      env: { HOME: home, USERPROFILE: home }, stderr: 'pipe',
    })
    const client = new Client({ name: 'QuPilot-test', version: '1' })
    t.after(() => client.close())
    await client.connect(transport, { timeout: 6000 })
    assert.equal(client.getServerVersion().version, manifest.version)
    assert.ok(client.getInstructions().includes('login ' + host.id))
    const { tools } = await client.listTools({})
    assert.deepEqual(tools.map(tool => tool.name), ['qupilot_status', 'show_result'])
    const result = await client.callTool({ name: 'run_sampling', arguments: {} })
    assert.equal(result.isError, true)
    assert.ok(result.content[0].text.includes('login ' + host.id))
    assert.equal(existsSync(join(home, '.qupilot/accounts/' + host.id + '.json')), false)
  })
}

function fixture(t) {
  const home = temp(t)
  const state = { market: undefined, current: undefined, calls: [] }
  const host = {
    ...codex,
    source: () => state.market,
    register(run, path) { state.market = path; state.calls.push('register') },
    unregister() { state.market = undefined; state.calls.push('unregister') },
    install() {
      state.calls.push('install')
      if (state.fail) throw new Error('Simulated CLI interruption')
      state.current = { enabled: true, version: state.version ?? manifest.version }
    },
    installed() { return state.current },
    remove() { state.current = undefined; state.calls.push('remove') },
  }
  return { home, state, install: () => installNative(host, { home, invoke: () => assert.fail() }) }
}

test('updates keep a single local marketplace and protect manual changes', t => {
  const { install, state } = fixture(t)
  assert.equal(install(), manifest.version)
  assert.equal(install(), manifest.version)
  assert.deepEqual(state.calls, ['register','install','install'])
  const path = join(state.market, 'other-file')
  writeFileSync(path, 'user data')
  assert.throws(install, /custom changes/)
  assert.equal(read(path), 'user data')
})

test('a conflicting marketplace or unmanaged target is never replaced', t => {
  const { state, install, home } = fixture(t)
  state.market = home
  assert.throws(install, /already uses/)
  state.market = undefined
  mkdirSync(join(privateFolder('marketplaces', home), 'codex'))
  assert.throws(install, /not a managed/)
  assert.equal(state.calls.length, 0)
})

test('a failed fresh verification removes only the just-created registration', t => {
  const { home, state, install } = fixture(t)
  state.version = '0.0.0'
  assert.throws(install, /did not enable/)
  assert.deepEqual(state.calls, ['register','install','remove','unregister'])
  assert.deepEqual(readdirSync(join(home, '.qupilot/marketplaces')), [])
})

test('a failed update restores the complete prior directory', t => {
  const { state, install } = fixture(t)
  install()
  const marker = join(state.market, '.qupilot-managed.json')
  const initial = read(marker)
  state.fail = true
  assert.throws(install, /interruption/)
  assert.equal(read(marker), initial)
  assert.deepEqual(state.calls, ['register','install','install'])
})
