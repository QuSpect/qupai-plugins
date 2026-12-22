import assert from 'node:assert/strict'
import { buildPreview } from '../scripts/build-client.mjs'
import { Client, InMemoryTransport } from '@modelcontextprotocol/client'
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { account, currentMember, origin } from '../shared/account.js'
import { allowed } from '../shared/quspect.js'
import { grants } from '../adapters/native/storage.js'
import { manageAccount } from '../adapters/native/account.js'
import { remote } from '../adapters/native/session.js'
import { createBridge } from '../adapters/native/server.js'
import { present } from '../adapters/native/artifacts.js'

const key = 'qpk_' + 'b'.repeat(16) + '_' + 'x'.repeat(43)

// A key in the developer's own environment must not sign these tests in.
delete process.env.QUPAI_API_KEY
delete process.env.QUPAI_SERVER
const grant = { kind: 'grant', payload: { via: 'device', origin, secret: key } }
const template = buildPreview()
const circuitSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>'
const svgResult = svg => ({ content: [], _meta: { 'qupai/display-files': { files: [
  { path: 'circuit.svg', text: svg }, { path: 'source.py', text: 'example' },
  { path: '../outside', text: 'rejected' }, { path: 'extra.svg', text: 'discarded' },
] } } })
function temp(t) {
  const home = mkdtempSync(join(tmpdir(), 'QuPilot grants '))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  return home
}

function network(t) {
  const fx = { calls: [], connects: 0, requests: [], result: { content: [{ type: 'text', text: 'ok' }] } }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    fx.requests.push({ url, init })
    assert.equal(String(url), origin + '/mcp/quspect')
    assert.equal(init.headers.get('Authorization'), 'Bearer ' + key)
    assert.equal(init.redirect, 'error')
    if (init.method !== 'POST') return new Response(null, { status: 405 })
    const msg = JSON.parse(init.body)
    const answer = result => Response.json({ jsonrpc: '2.0', id: msg.id, result })
    if (msg.method === 'initialize') {
      fx.connects++
      return answer({ protocolVersion: msg.params.protocolVersion, serverInfo: { name: 'test', version: '1' }, capabilities: { tools: {} } })
    }
    if (msg.method === 'notifications/initialized') return new Response(null, { status: 202 })
    if (msg.method === 'tools/list') return answer({
      tools: [...allowed, 'unreviewed'].map(name => ({
        name, description: name,
        inputSchema: { type: 'object', properties: { code: { type: 'string' },
          ...(name === 'run_sampling' ? { counts: { type: 'object' }, result_file: { type: 'string' } } : {}) } },
      })),
    })
    if (msg.method === 'tools/call') {
      fx.calls.push(msg.params)
      if (fx.reject) return new Response('private ' + key, { status: fx.reject })
      return answer(fx.result)
    }
    throw new Error('Unexpected request.')
  })
  return fx
}

async function bridge(t, target = 'codex') {
  const home = temp(t)
  const credentials = grants(target, home)
  const fx = network(t)
  const server = createBridge(target, { home, credentials, template, instructions: 'Example.' })
  const client = new Client({ name: 'test', version: '1' })
  const [left, right] = InMemoryTransport.createLinkedPair()
  await server.connect(right)
  await client.connect(left)
  t.after(async () => { await client.close(); await server.close() })
  return { home, credentials, fx, client, call: (name, args = {}) => client.callTool({ name, arguments: args }) }
}

test('terminal grants are private and clearing one does not unlink the other', async t => {
  const home = temp(t)
  const a = grants('codex', home), b = grants('claude', home)
  a.commit(grant)
  assert.equal(await currentMember(b), undefined)
  if (process.platform !== 'win32') {
    assert.equal(statSync(a.file).mode & 0o777, 0o600)
    assert.equal(statSync(join(home, '.qupilot/accounts')).mode & 0o777, 0o700)
    chmodSync(a.file, 0o644)
    await assert.rejects(currentMember(a), /Cannot read/)
    chmodSync(a.file, 0o600)
  }
  writeFileSync(b.file, readFileSync(a.file), { mode: 0o600 })
  await assert.rejects(currentMember(b), /Cannot read/)
  b.commit(grant)
  await manageAccount('logout', 'codex', { credentials: a })
  assert.equal(a.readRecord(account), undefined)
  assert.equal((await currentMember(b)).secret, key)
  assert.throws(() => grants('../outside', home), /Expected/)
})

test('device authorization cannot disclose a code over non-interactive stdout', async t => {
  const credentials = grants('codex', temp(t))
  const fx = network(t)
  await assert.rejects(manageAccount('login', 'codex', { credentials, terminal: false }), /interactive terminal/)
  assert.equal(fx.requests.length, 0)
})

test('a terminal login opens the browser and says what to press; without one it gives the code', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ request_id: 'handle', verification_url: origin + '/device',
    code: 'BCDF-GHJK', interval: 1, expires_in: 600 }, { status: 201 }))
  const old = process.env.SSH_CONNECTION
  delete process.env.SSH_CONNECTION
  t.after(() => { if (old !== undefined) process.env.SSH_CONNECTION = old })
  for (const [here, opens, says] of [[true, true, /^Your browser is opening: press Authorize there to connect QuPilot for Codex\.[^]*enter the code BCDF-GHJK/],
    [true, false, /^Open https:\/\/qupai\.quspect\.com\/device and authorize QuPilot for Codex\. Enter the code BCDF-GHJK/],
    [false, true, /^Open https:/]]) {
    const controller = new AbortController(), opened = []
    let said
    await assert.rejects(manageAccount('login', 'codex', {
      credentials: grants('codex', temp(t)), terminal: true, here, signal: controller.signal,
      open: async address => { opened.push(address); return opens },
      notify(text) { said = text; controller.abort() },
    }), /cancelled/)
    assert.match(said, says)
    assert.deepEqual(opened, here ? [origin + '/device?request=BCDF-GHJK'] : [])
  }
})

test('only explicit CLI reuse stores a fingerprint and rejects a changed account', async t => {
  const home = temp(t), credentials = grants('claude', home)
  const path = join(home, 'synthetic.json')
  const before = process.env.QUPAI_CREDENTIALS
  t.after(() => { if (before === undefined) delete process.env.QUPAI_CREDENTIALS; else process.env.QUPAI_CREDENTIALS = before })
  process.env.QUPAI_CREDENTIALS = path
  const put = api_key => writeFileSync(path, JSON.stringify({ kind: 'browser', server: origin, api_key }))
  put(key)
  const fx = network(t)
  assert.match(await manageAccount('status', 'claude', { credentials }), /signed out/)
  assert.equal(fx.requests.length, 0)
  assert.match(await manageAccount('login', 'claude', { credentials, cli: true }), /24 QuSpect tools/)
  assert.ok(!readFileSync(credentials.file, 'utf8').includes(key))
  put(key.replace(/x$/, 'z'))
  await assert.rejects(manageAccount('status', 'claude', { credentials }), /login claude/)
  assert.equal(fx.connects, 1)
})

test('late file notifications retain a connection opened with the current grant', async t => {
  const fx = network(t)
  const credentials = grants('codex', temp(t))
  const session = remote('codex', credentials)
  t.after(session.reset)
  credentials.commit(grant)
  const catalog = await session.catalog()
  await session.refreshGrant()
  assert.equal(await session.catalog(), catalog)
  assert.equal(fx.connects, 1)
  credentials.clear()
  await session.refreshGrant()
  await assert.rejects(catalog.get('inspect_circuit').invoke({}, new AbortController().signal), /Authorization changed/)
  assert.equal(fx.calls.length, 0)
})

for (const target of ['codex','claude']) {
  test(target + ' starts without network, filters tool inputs and rejects calls after logout', async t => {
    const { client, fx, call, credentials } = await bridge(t, target)
    const empty = (await client.listTools({})).tools
    assert.deepEqual(empty.map(t => t.name), ['qupilot_status', 'show_result'])
    assert.ok(empty[0].description.includes('login ' + target))
    assert.equal(fx.requests.length, 0)
    credentials.commit(grant)
    const { tools } = await client.listTools({})
    assert.equal(tools.length, 27)
    assert.deepEqual(tools.slice(0, 3).map(t => t.name), ['show_result', 'live_chips', 'chip_calibration'])
    assert.deepEqual(Object.keys(tools.find(t => t.name === 'run_sampling').inputSchema.properties), ['code'])
    assert.ok(!JSON.stringify(tools).includes(key))
    assert.ok((await call('unreviewed')).isError)
    assert.ok((await call('run_sampling', { result_file: 'local' })).isError)
    assert.ok((await call('run_sampling', { counts: { '00': 1024 } })).isError)
    assert.equal(fx.calls.length, 0)
    assert.equal((await call('inspect_circuit', { code: 'sample' })).content[0].text, 'ok')
    credentials.clear()
    assert.equal((await call('inspect_circuit')).isError, true)
    assert.equal(fx.calls.length, 1)
  })
}

test('signed out names the local run, and QUPAI_API_KEY connects without a stored grant', async t => {
  t.after(() => { delete process.env.QUPAI_API_KEY })
  const { client, fx, credentials } = await bridge(t, 'claude')
  const [status] = (await client.listTools({})).tools
  assert.match(status.description, /not connected/)
  assert.match(status.description, /sandbox-sdk/)
  assert.match(await manageAccount('status', 'claude', { credentials }), /signed out\. QuSpect still runs locally/)
  assert.equal(fx.requests.length, 0)
  process.env.QUPAI_API_KEY = key
  assert.match(await manageAccount('status', 'claude', { credentials }), /24 QuSpect tools\. Connected by QUPAI_API_KEY\./)
  assert.equal((await client.listTools({})).tools.length, 27)
  assert.equal(credentials.readRecord(account), undefined)
  assert.match(await manageAccount('logout', 'claude', { credentials }), /QUPAI_API_KEY is set here/)
  delete process.env.QUPAI_API_KEY
  assert.deepEqual((await client.listTools({})).tools.map(tool => tool.name), ['qupilot_status', 'show_result'])
})

test('expired grants and reflected keys never enter a native tool result or trigger a retry', async t => {
  const { call, credentials, fx } = await bridge(t)
  credentials.commit(grant)
  fx.reject = 401
  const refused = await call('inspect_circuit')
  assert.equal(refused.isError, true)
  assert.ok(!JSON.stringify(refused).includes(key))
  assert.match(refused.content[0].text, /login codex/)
  fx.reject = undefined
  fx.result = { content: [{ type: 'text', text: key }] }
  const reflected = await call('inspect_circuit')
  assert.ok(reflected.isError && !JSON.stringify(reflected).includes(key))
  assert.equal(fx.calls.length, 2)
})

test('native diagrams use reviewed filenames and validated, non-executable image content', async t => {
  const home = temp(t)
  const draw = svg => present('render_circuit_svg', {}, svgResult(svg), { home, template })
  for (const svg of ['<script/>', circuitSvg.replace('</svg>', '<script>alert(1)</script></svg>')]) {
    assert.equal((await draw(svg)).isError, true)
  }
  assert.deepEqual(readdirSync(home), [])
  const result = await draw(circuitSvg)
  const text = result.content[0].text
  assert.doesNotMatch(text, /<svg|outside|extra.svg|example/)
  const [html,svg,source] = text.split('\n').slice(1)
  const page = readFileSync(html, 'utf8')
  assert.doesNotMatch(page, /%%NONCE%%|%%PAYLOAD%%|%%ORBIT%%|innerHTML|qupilot:distribution/)
  assert.match(page, /function distribution\(/)
  assert.match(page, /default-src 'none'/)
  assert.equal(readFileSync(svg, 'utf8'), circuitSvg)
  assert.equal(readFileSync(source, 'utf8'), 'example')
  assert.equal(text.split('\n').length, 4)
})

test('partial native charts retain the full denominator, untrusted labels and exact counts', async t => {
  const home = temp(t)
  const label = '</script><script>alert(1)</script>'
  const counts = { shots: 1000, truncated: true, counts: { '00': 240 }, sampling_metadata: { label } }
  const sample = data => present('run_noisy_sampling', {}, { content: [{ type: 'text', text: JSON.stringify(data) }] }, { home, template })
  const answer = await sample(counts)
  const [html,csv,raw] = answer.content[0].text.split('\n').slice(-3)
  const content = readFileSync(html, 'utf8')
  assert.ok(!content.includes(label))
  assert.equal(readFileSync(csv, 'utf8'), 'state,count,probability\n00,240,0.24\n')
  assert.deepEqual(JSON.parse(readFileSync(raw, 'utf8')), counts)
  const invalid = await sample({ ...counts, truncated: false })
  assert.match(invalid.content[0].text, /No chart/)
  assert.equal(readdirSync(join(home,'.qupilot/results')).length, 1)
})

test('an emulated run on a real chip gets the same measurement chart', async t => {
  const home = temp(t)
  const result = { emulated: true, shots: 100, truncated: false, num_clbits: 2, counts: { '00': 52, '11': 45, '01': 3 },
    device: { name: 'QZ01-repetition_code', calibrated_at: '2026-10-09 17:02:43' }, as_calibrated: false, noise_scale: 2,
    calibration_overrides: { cz_fidelity: 0.999 } }
  const answer = await present('emulate_on_device', {}, { content: [{ type: 'text', text: JSON.stringify(result) }] }, { home, template })
  const [html, csv] = answer.content[0].text.split('\n').slice(-3)
  assert.match(answer.content[0].text, /QuSpect measurement distribution/)
  // The page's data names the chip and what was changed of its noise.
  const payload = /atob\('([A-Za-z0-9+/=]+)'\)/.exec(readFileSync(html, 'utf8'))[1]
  assert.deepEqual(JSON.parse(Buffer.from(payload, 'base64').toString()).sample.chip,
    { name: 'QZ01-repetition_code', day: '2026-10-09', scale: 2, overrides: [['cz_fidelity', 0.999]], changed: true })
  assert.equal(readFileSync(csv, 'utf8'), 'state,count,probability\n00,52,0.52\n11,45,0.45\n01,3,0.03\n')
})

const localCounts = { counts: { '00': 527, '11': 497 }, shots: 1024, seed: 7, circuit: 'bell', num_qubits: 2, quspect: '0.6.4' }
const pagePayload = html => JSON.parse(Buffer.from(/atob\('([A-Za-z0-9+/=]+)'\)/.exec(readFileSync(html, 'utf8'))[1], 'base64').toString())

test('a local run gets the hosted preview pages with no sign-in and no request', async t => {
  const { home, fx, call } = await bridge(t, 'claude')
  const put = (name, value) => { const path = join(home, name); writeFileSync(path, value); return path }
  const circuit = put('bell.svg', circuitSvg), counts = put('bell-counts.json', JSON.stringify(localCounts)), source = put('bell.py', 'qc.h(0)')
  const answer = await call('show_result', { circuit, counts, source })
  assert.ok(!answer.isError)
  const text = answer.content[0].text
  assert.match(text, /^Local QuSpect run\./)
  assert.match(text, /1024 shots: 00 527, 11 497/)
  assert.doesNotMatch(text, /<svg|qc\.h/)
  const [drawing, chart] = text.split('\n').slice(-2)
  assert.deepEqual(pagePayload(drawing).files, ['circuit.svg', 'source.py'])
  assert.deepEqual(pagePayload(chart).sample.local, { version: '0.6.4' })
  assert.equal(readFileSync(chart, 'utf8').includes('Local run'), true)
  // One of the two is enough.
  assert.equal((await call('show_result', { counts })).content[0].text.split('\n').length, 3)
  assert.equal(fx.requests.length, 0)
})

test('show_result reads only named, regular files of the right kind and says what is wrong', async t => {
  const { home, fx, call } = await bridge(t)
  const put = (name, value) => { const path = join(home, name); writeFileSync(path, value); return path }
  const refused = async (args, says) => {
    const answer = await call('show_result', args)
    assert.equal(answer.isError, true)
    assert.match(answer.content[0].text, says)
  }
  const good = put('good.json', JSON.stringify(localCounts))
  await refused({}, /Name a circuit file/)
  await refused({ counts: good, path: '/etc/passwd' }, /Unknown argument/)
  await refused({ counts: 'good.json' }, /absolute path/)
  await refused({ counts: join(home, 'missing.json') }, /There is no file/)
  await refused({ counts: put('secret.txt', 'private') }, /\.json file/)
  await refused({ circuit: put('page.svg', circuitSvg.replace('</svg>', '<script>alert(1)</script></svg>')) }, /not a QuSpect diagram/)
  await refused({ counts: put('short.json', JSON.stringify({ ...localCounts, shots: 2000 })) }, /add up to shots/)
  // A run on a chip is not a local simulation, whatever the file calls it.
  await refused({ counts: put('chip.json', JSON.stringify({ ...localCounts, chip: 'QZ01' })) }, /cannot be drawn/)
  await refused({ circuit: put('big.svg', ' '.repeat(2_097_153)) }, /too large/)
  if (process.platform !== 'win32') {
    const link = join(home, 'link.json')
    symlinkSync(good, link)
    await refused({ counts: link }, /There is no file/)
  }
  assert.equal(existsSync(join(home, '.qupilot/results')), false)
  assert.equal(fx.requests.length, 0)
})
