import assert from 'node:assert/strict'
import test from 'node:test'
import { origin } from '../shared/account.js'
import { Gateway } from '../adapters/dsh/gateway.js'

const secret = 'qpk_' + 'a'.repeat(16) + '_' + 's'.repeat(43)

// A key in the developer's own environment must not sign these tests in.
delete process.env.QUPAI_API_KEY
delete process.env.QUPAI_SERVER
const grant = { kind: 'grant', payload: { origin, secret, via: 'device' } }

function tool(name, fields = []) {
  const properties = Object.fromEntries(fields.map(field => [field, { type: 'string' }]))
  return { name, description: name, inputSchema: { type: 'object', properties } }
}
const catalog = [
  tool('run_sampling', ['code', 'counts', 'result_file']), tool('inspect_circuit'),
  tool('render_circuit_svg', ['code']), tool('future_method'),
]

function registry() {
  const tools = new Map()
  tools.register = definition => {
    assert.ok(!tools.has(definition.name))
    tools.set(definition.name, definition)
    return () => tools.delete(definition.name)
  }
  return tools
}

// Exercise the real Streamable HTTP SDK, with the network replaced at fetch.
function fixture(t, options = {}) {
  const requests = [], calls = [], deliveries = [], files = new Map(), events = {}
  const tools = registry()
  const agent = { ctx: { tools: registry() }, session: { append: (...args) => deliveries.push(args) } }
  const exec = { agent, signal: new AbortController().signal, callId: 'call' }
  const ctx = {
    tools,
    credentials: { readRecord: () => grant },
    workingDirectory: { ensure: () => '/session' },
    agents: { turnBoundaryOf: () => ({ openTurnStartSeq: 8, lastTurn: 3 }) },
    on(name, listener) { events[name] = listener },
    get(name) { return this[name] },
    sandboxPolicy: { resolve: () => ({ mode: 'workspace-write' }) },
    fs: {
      sandboxMode: 'workspace-write',
      resolve: (file, { cwd }) => cwd + '/' + file,
      processPath: path => path,
      writeText(path, text, intent, signal, policy) {
        assert.equal(intent.kind, 'createIfAbsent')
        assert.equal(policy.mode, 'workspace-write')
        assert.equal(signal, exec.signal)
        files.set(path, text)
      },
      writeBytes(...args) { this.writeText(...args) },
    },
  }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const listing = String(url).split('/').pop()
    requests.push({ url, init, listing })
    if (init.method !== 'POST') return new Response(null, { status: 405 })
    if (options.deny) return new Response('do not disclose ' + secret, { status: 403 })
    const message = JSON.parse(init.body)
    const answer = result => Response.json({ jsonrpc: '2.0', id: message.id, result },
      { headers: { 'Mcp-Session-Id': 'test-' + listing } })
    if (message.method === 'initialize') return answer({
      protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: listing, version: '1' },
    })
    if (message.method === 'notifications/initialized') return new Response(null, { status: 202 })
    if (message.method === 'tools/list') {
      if (options.stale) {
        options.stale = false
        return new Response(null, { status: 404 })
      }
      return answer({ tools: options.catalog ?? catalog })
    }
    if (message.method === 'tools/call') {
      calls.push(message.params)
      if (options.fail) return new Response(secret, { status: options.fail })
      return answer(options.result ?? { content: [{ type: 'text', text: 'real result' }] })
    }
    throw new Error('Unexpected method ' + message.method)
  })
  const gateway = new Gateway(ctx)
  t.after(() => gateway.reset())
  return { ctx, gateway, agent, exec, tools, calls, requests, events, files, deliveries }
}

test('signed out leaves the loader, which points to a local run, and its card, with no requests to QuPai', async t => {
  const { ctx, gateway, requests, tools, exec, agent } = fixture(t)
  ctx.credentials.readRecord = () => undefined
  assert.equal(await gateway.discover(), undefined)
  assert.deepEqual([...tools.keys()], ['mcp__quspect__load_tools', 'mcp__quspect__show_result'])
  const reply = await tools.get('mcp__quspect__load_tools').execute({ tools: ['run_sampling'] }, exec)
  assert.match(reply, /not connected/)
  assert.match(reply, /sandbox-sdk/)
  assert.match(reply, /qupilot login/)
  assert.equal(agent.ctx.tools.size, 0)
  assert.equal(requests.length, 0)
})

test('QUPAI_API_KEY connects without a sign-in, and a sign-in made in DSH comes first', async t => {
  const other = 'qpk_' + 'c'.repeat(16) + '_' + 'e'.repeat(43)
  t.after(() => { delete process.env.QUPAI_API_KEY; delete process.env.QUPAI_SERVER })
  const { ctx, gateway, requests } = fixture(t)
  // Closing an earlier session sends its own DELETE later, so compare the calls that open one.
  const keys = () => [...new Set(requests.filter(r => r.init.method === 'POST').map(r => r.init.headers.get('Authorization')))]
  process.env.QUPAI_API_KEY = other
  assert.ok((await gateway.discover()).has('inspect_circuit'))
  assert.deepEqual(keys(), ['Bearer ' + secret])
  gateway.reset()
  requests.length = 0
  ctx.credentials.readRecord = () => undefined
  assert.ok((await gateway.discover()).has('inspect_circuit'))
  assert.deepEqual(keys(), ['Bearer ' + other])
  gateway.reset()
  requests.length = 0
  process.env.QUPAI_SERVER = 'https://other.example'
  await assert.rejects(gateway.discover(), error => /another QuPai platform/.test(error.message) && !error.message.includes(other))
  process.env.QUPAI_SERVER = origin
  process.env.QUPAI_API_KEY = 'not-a-key'
  await assert.rejects(gateway.discover(), /not a QuPai personal key/)
  assert.deepEqual(keys(), [])
})

test('only the QuSpect endpoint receives the key, with no recorded-result or workspace arguments', async t => {
  const { gateway, requests, exec, calls } = fixture(t)
  const [tools, same] = await Promise.all([gateway.discover(), gateway.discover()])
  assert.equal(tools, same)
  assert.deepEqual([...tools.keys()], ['run_sampling', 'inspect_circuit', 'render_circuit_svg', 'live_chips', 'chip_calibration'])
  assert.equal(requests.filter(req => req.init.body?.includes('"method":"initialize"')).length, 1)
  const sampling = tools.get('run_sampling')
  assert.deepEqual(Object.keys(sampling.parameters.properties), ['code'])
  await assert.rejects(sampling.execute({ counts: 'invented' }, exec), /Unknown/)
  assert.equal(await sampling.execute({ code: 'example' }, exec), 'real result')
  assert.deepEqual(calls, [{ name: 'run_sampling', arguments: { code: 'example' } }])
  for (const { url, init } of requests) {
    assert.equal(url, origin + '/mcp/quspect')
    assert.equal(init.redirect, 'error')
    assert.equal(init.headers.get('Authorization'), 'Bearer ' + secret)
    assert.ok(!init.body?.includes(secret))
    if (init.body?.includes('"method":"tools/call"')) {
      assert.equal(init.headers.get('Mcp-Session-Id'), 'test-quspect')
    }
  }
})

test('only requested tools load in the invoking agent and logout invalidates old handles', async t => {
  const { gateway, tools, exec, agent, calls, ctx } = fixture(t)
  const load = tools.get('mcp__quspect__load_tools')
  for (const name of ['future_method', 'missing', 'submit_hardware_verification']) {
    await assert.rejects(load.execute({ tools: ['inspect_circuit', name] }, exec))
  }
  assert.equal(agent.ctx.tools.size, 0)
  await load.execute({ tools: ['inspect_circuit', 'inspect_circuit'] }, exec)
  assert.equal(agent.ctx.tools.size, 1)
  const inspect = agent.ctx.tools.get('mcp__quspect__inspect_circuit')
  assert.ok(!tools.has(inspect.name))
  assert.equal(await inspect.execute({}, exec), 'real result')
  ctx.credentials.readRecord = () => undefined
  await assert.rejects(inspect.execute({}, exec), /Authorization changed/)
  gateway.reset()
  assert.equal(agent.ctx.tools.size, 0)
  assert.match(await load.execute({ tools: ['inspect_circuit'] }, exec), /not connected/)
  assert.equal(agent.ctx.tools.size, 0)
  assert.equal(calls.length, 1)
})

test('access refusal is recoverable without restarting DSH', async t => {
  const options = { deny: true }
  const { gateway } = fixture(t, options)
  await assert.rejects(gateway.discover(), error => /Access denied/.test(error.message) && !error.message.includes(secret))
  options.deny = false
  assert.equal((await gateway.discover()).size, 5)
})

test('status verifies the current grant and renews an expired session without running a tool', async t => {
  const options = {}
  const { gateway, agent, requests, calls } = fixture(t, options)
  await gateway.load(['inspect_circuit'], agent)
  assert.equal((await gateway.discover(true)).size, 5)
  assert.equal(agent.ctx.tools.size, 1)
  options.stale = true
  assert.equal((await gateway.discover(true)).size, 5)
  assert.equal(requests.filter(req => req.init.body?.includes('"method":"initialize"')).length, 2)
  assert.equal(agent.ctx.tools.size, 0)
  options.deny = true
  await assert.rejects(gateway.discover(true), /Access denied/)
  options.deny = false
  assert.equal((await gateway.discover(true)).size, 5)
  assert.equal(calls.length, 0)
})

test('a failed call is not replayed and response bodies never become authentication diagnostics', async t => {
  const { gateway, exec, calls } = fixture(t, { fail: 401 })
  const tools = await gateway.discover()
  await assert.rejects(tools.get('run_sampling').execute({}, exec),
    error => !error.message.includes(secret) && /qupilot login/.test(error.message))
  assert.equal(calls.length, 1)
})

test('a server error and a reflected key cannot be reported as successful tool output', async t => {
  for (const result of [{ isError: true, content: [{ type: 'text', text: 'invalid circuit' }] },
    { content: [{ type: 'text', text: secret }] }]) {
    const { gateway, exec } = fixture(t, { result })
    const tools = await gateway.discover()
    await assert.rejects(tools.get('run_sampling').execute({}, exec),
      error => !error.message.includes(secret))
    gateway.reset()
    t.mock.restoreAll()
  }
})

test('small QUBO checks use both triangles and preserve the original service result', async t => {
  const { gateway, exec, calls } = fixture(t, { catalog: [tool('solve_qubo', ['matrix', 'model_file'])] })
  const solve = (await gateway.discover()).get('solve_qubo')
  assert.deepEqual(Object.keys(solve.parameters.properties), ['matrix'])
  const check = matrix => solve.execute({ matrix }, exec)
  const symmetric = await check([[-1, 2], [2, -2]])
  assert.ok(symmetric.startsWith('real result\n\nDSH local enumeration'))
  assert.ok(symmetric.endsWith('00 = 0\n01 = -2\n10 = -1\n11 = 1'))
  assert.equal(await check([[-1, 4], [0, -2]]), symmetric)
  assert.equal(await check(Array.from({ length: 5 }, () => Array(5).fill(0))), 'real result')
  assert.equal(calls.length, 3)
})

test('circuit files stay local and diagrams reach only the presentation metadata', async t => {
  const files = [{ path: 'circuit.svg', text: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>' },
    { path: 'source.py', text: 'source' }, { path: '../outside', text: 'blocked' }]
  const fx = fixture(t, { result: { content: [], _meta: { 'qupai/display-files': { files } } } })
  const render = (await fx.gateway.discover()).get('render_circuit_svg')
  const value = await render.execute({ code: 'example' }, fx.exec)
  const text = render.output.render({},value)[0].text
  assert.ok(!text.includes('<svg'))
  assert.match(text, /source\.py/)
  for (const name of fx.files.keys()) assert.match(name, /^\/session\/quspect-[\da-f-]+\/(circuit\.(svg|png)|source\.py)$/)
  const meta = render.output.presentationMeta({},value)
  assert.deepEqual(meta.quspect.files, { svg:files[0].text, source:'source' })
  assert.equal(render.output.presentationMeta({}, { svg:'<script/>' }), null)
  assert.deepEqual(fx.deliveries, [])
  assert.equal(fx.events['tools/result'], undefined)
})

test('DSH rejects unsafe diagrams before writing even the companion files', async t => {
  const files = [{ path: 'source.py', text: 'source' },
    { path: 'circuit.svg', text: '<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>' }]
  const fx = fixture(t, { result: { content: [], _meta: { 'qupai/display-files': { files } } } })
  const render = (await fx.gateway.discover()).get('render_circuit_svg')
  await assert.rejects(render.execute({ code: 'example' }, fx.exec), /No safe QuSpect diagram/)
  assert.equal(fx.files.size, 0)
})

test('restore only reviewed tool names using fresh schemas and no replay', async t => {
  const { agent, events, calls, requests, tools } = fixture(t)
  agent.session.requestHeader = () => ({ tools: [
    { name: 'mcp__quspect__run_sampling', parameters: { properties: { counts: {} } } },
    { name: 'mcp__quspect__run_sampling' }, { name: 'mcp__quspect__load_tools' },
    { name: 'mcp__quspect__solve_qubo' }, { name: 'mcp__quspect__future_method' },
    { name: 'mcp__unrelated__inspect_circuit' }, null, 'other',
  ] })
  const restore = source => events['agent/created']({ agent, source })
  await restore('resume')
  await restore('compact')
  assert.deepEqual([...agent.ctx.tools.keys()], ['mcp__quspect__run_sampling'])
  const restored = agent.ctx.tools.get('mcp__quspect__run_sampling')
  assert.deepEqual(Object.keys(restored.parameters.properties), ['code'])
  assert.equal(tools.size, 2)
  assert.equal(requests.filter(r => r.init.body?.includes('tools/list')).length, 1)
  assert.equal(calls.length, 0)
})

test('new, cleared, signed-out, unrelated and aborted sessions need no MCP connection', async t => {
  const { ctx, requests, events, agent } = fixture(t)
  let tools = [{ name: 'mcp__quspect__inspect_circuit' }]
  agent.session.requestHeader = () => ({ tools })
  const restore = (source, signal) => events['agent/created']({ agent, source, signal })
  await restore('startup')
  await restore('clear')
  await restore('resume', AbortSignal.abort())
  tools = [{ name: 'mcp__quspect__load_tools' }]
  await restore('resume')
  tools = null
  await restore('resume')
  tools = [{ name: 'mcp__quspect__inspect_circuit' }]
  ctx.credentials.readRecord = () => undefined
  await restore('resume')
  assert.equal(requests.length, 0)
  assert.equal(agent.ctx.tools.size, 0)
})

test('refused discovery does not prevent resuming and a later explicit load can succeed', async t => {
  const options = { deny: true }
  const { gateway, agent, events, calls } = fixture(t, options)
  agent.session.requestHeader = () => ({ tools: [{ name: 'mcp__quspect__inspect_circuit' }] })
  await events['agent/created']({ agent, source: 'resume' })
  assert.equal(agent.ctx.tools.size, 0)
  options.deny = false
  await gateway.load(['inspect_circuit'], agent)
  assert.equal(agent.ctx.tools.size, 1)
  assert.equal(calls.length, 0)
})

test('complete two-bit histograms preserve the original JSON and count matching versus different bits', async t => {
  const { gateway } = fixture(t, { catalog: [tool('run_sampling'), tool('run_noisy_sampling'), tool('emulate_on_device')] })
  const discovered = await gateway.discover()
  for (const name of ['run_sampling', 'run_noisy_sampling', 'emulate_on_device']) {
    const { output } = discovered.get(name)
    for (const [counts, summary] of [
      [{ '00': 527, '11': 497 }, '同值（00、11）1024 次，异值（01、10）0 次，共 1024 次，全部同值'],
      [{ '10': 527, '01': 497 }, '同值（00、11）0 次，异值（01、10）1024 次，共 1024 次，全部异值'],
      [{ '10': 527, '01': 490, '11': 7 }, '同值（00、11）7 次，异值（01、10）1017 次，共 1024 次，有同值也有异值'],
    ]) {
      const raw = JSON.stringify({ num_clbits: 2, counts, shots: 1024, truncated: false })
      const blocks = output.render({}, raw)
      assert.equal(blocks[0].text, raw)
      assert.equal(blocks.length, 2)
      assert.ok(blocks[1].text.includes(summary))
    }
  }
})

test('incomplete or malformed results and other bit widths never receive a two-bit conclusion', async t => {
  const { gateway } = fixture(t)
  const { output } = (await gateway.discover()).get('run_sampling')
  const good = { num_clbits: 2, counts: { '10': 3 }, shots: 3, truncated: false }
  for (const patch of [{ truncated: true }, { counts: { '10': -1, '01': 4 } }, { num_clbits: 3 },
    { counts: { '11': 1.5, '10': 1.5 } }, { shots: 5 }, { counts: { '100': 3 } },
    { counts: null }, { shots: 0, counts: {} }]) {
    const raw = JSON.stringify({ ...good, ...patch })
    assert.deepEqual(output.render({}, raw), [{ type: 'text', text: raw }])
  }
  assert.equal(output.render({}, 'unavailable').length, 1)
})

test('a slow listing cannot prevent a conversation from opening or add tools after the cutoff', async t => {
  const { agent, gateway, events } = fixture(t)
  agent.session.requestHeader = () => ({ tools: [{ name: 'mcp__quspect__inspect_circuit' }] })
  const delayed = Promise.withResolvers()
  t.mock.method(gateway, 'discover', () => delayed.promise)
  const resume = events['agent/created']({ agent, source: 'resume' })
  await resume
  delayed.resolve(new Map([['inspect_circuit', { name: 'mcp__quspect__inspect_circuit' }]]))
  await Promise.resolve()
  assert.equal(agent.ctx.tools.size, 0)
})

test('only the reviewed QuSpect loader owns the QuPilot prompt, 24 QuSpect tool names and 2 for live chips', t => {
  const { tools, requests } = fixture(t)
  const loader = tools.get('mcp__quspect__load_tools')
  assert.equal(loader.guidance.order, 'MCP_SERVERS')
  assert.equal(loader.guidance.section, 'mcp:quspect:qupilot')
  const names = loader.parameters.properties.tools.items.enum
  assert.equal(new Set(names).size, 26)
  assert.deepEqual(names.slice(24), ['live_chips', 'chip_calibration'])
  assert.ok(names.includes('run_sampling') && names.includes('render_circuit_svg'))
  assert.ok(names.every(n => !/hardware|lqcloud|qpu|qutex|submit/.test(n)))
  const text = loader.guidance.text
  assert.match(text, /QuPilot is the quantum computing assistant/)
  assert.match(text, /only to quantum work/)
  assert.match(text, /same circuit/)
  assert.match(text, /one basis alone/)
  assert.match(text, /Never ask for a key/)
  assert.doesNotMatch(text, /qpk_|https?:|LoadSkill|ReadArtifact|PresentFiles|QPU|Q[uU]TeX/)
  assert.equal(requests.length, 0)
})

const drawing = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>'
const bell = JSON.stringify({ counts: { '00': 527, '11': 497 }, shots: 1024, seed: 7, circuit: 'bell', quspect: '0.6.4' })

test('a local run is drawn from the session files, signed out, and its files never reach the model', async t => {
  const { ctx, exec, tools, requests } = fixture(t)
  ctx.credentials.readRecord = () => undefined
  const disk = new Map([['/session/bell.svg', drawing], ['/session/bell.json', bell], ['/session/bell.py', 'qc.h(0)']])
  const reads = []
  Object.assign(ctx.fs, {
    lstat: (path, { cwd }) => disk.has(cwd + '/' + path) ? { type: 'file' } : undefined,
    readBytes(target, signal, limit) { reads.push([target, limit]); return new TextEncoder().encode(disk.get(target)) },
  })
  const show = tools.get('mcp__quspect__show_result')
  const value = await show.execute({ circuit: 'bell.svg', counts: 'bell.json', source: 'bell.py' }, exec)
  const [block] = show.output.render({}, value)
  assert.match(block.text, /1024 shots: 00 527, 11 497/)
  assert.doesNotMatch(block.text, /<svg|qc\.h/)
  assert.deepEqual(show.output.presentationMeta({}, value), { quspect: { version: 1, kind: 'local', files: { svg: drawing, source: 'qc.h(0)' }, counts: bell } })
  assert.deepEqual(reads, [['/session/bell.svg', 2097152], ['/session/bell.json', 1048576], ['/session/bell.py', 262144]])
  await assert.rejects(show.execute({ counts: 'missing.json' }, exec), /There is no file/)
  await assert.rejects(show.execute({ counts: 'bell.json' }, { ...exec, agent: undefined }), /Cannot read/)
  assert.equal(requests.length, 0)
})

test('chips are read with the account signed in now, and calibrations go into this conversation\'s workspace', async t => {
  const { ctx, exec, gateway, files } = fixture(t)
  const catalog = await gateway.discover()
  const reading = data => ({ configured: true, data, fetched_at: new Date().toISOString(), stale: false, refresh: { state: 'idle', error: null } })
  const asked = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const path = String(url).slice(origin.length)
    asked.push(path)
    if (path === '/v1/subsystem-tokens') return Response.json({ token: 'short-lived' }, { status: 201 })
    if (path.startsWith('/v1/external-credentials/')) return Response.json({ configured: path.endsWith('/logicqubit') })
    assert.equal(init.headers.Authorization, 'Bearer short-lived')
    return Response.json(reading(path.endsWith('/capabilities') ? { qubit_ids: ['1', '2'], couplings: [['1', '2']], qubit_metrics: [], coupler_metrics: [] }
      : [{ target: 'A', online: true, num_qubits: 2, queue_depth: 4 }]))
  })
  const live = catalog.get('live_chips'), calibration = catalog.get('chip_calibration')
  const shown = await live.execute({}, exec)
  const meta = live.output.presentationMeta({}, shown)
  assert.equal(meta.quspect.kind, 'chips')
  assert.equal(JSON.parse(meta.quspect.chips).chips[0].queue, 4)
  assert.match(live.output.render({}, shown)[0].text, /logicqubit\/A/)
  const saved = await calibration.execute({ chips: ['logicqubit/A'] }, exec)
  assert.equal(calibration.output.presentationMeta({}, saved), null)
  const [path, script] = [...files.keys()]
  assert.equal(script, path.replace(/[^/]+$/, 'rank_chips.py'))
  assert.match(files.get(script), /^def rank_chips\(qc, paths, out="ranking\.json"\):$/m)
  assert.match(path, /^\/session\/quspect-[0-9a-f-]{36}\/chip-1-logicqubit-A\.json$/)
  assert.ok(saved.summary.includes(path.slice('/session/'.length)))
  await assert.rejects(calibration.execute({ chips: ['logicqubit/A'] }, { ...exec, agent: undefined }), /Cannot save/)
  await assert.rejects(live.execute({ provider: 'other' }, exec), /Unknown argument for live_chips/)
  asked.length = 0
  ctx.credentials.readRecord = () => undefined
  await assert.rejects(live.execute({}, exec), /not connected/)
  assert.deepEqual(asked, [])
})

test('hosted tools with a local equal say that they are the fallback, and a chip emulation does not', async t => {
  const { gateway, tools } = fixture(t, { catalog: [tool('inspect_circuit'), tool('emulate_on_device'), tool('list_device_emulators')] })
  const loaded = await gateway.discover()
  assert.match(loaded.get('inspect_circuit').description, /^For when QuSpect cannot run on this machine/)
  for (const name of ['emulate_on_device', 'list_device_emulators']) assert.equal(loaded.get(name).description, name)
  const loader = tools.get('mcp__quspect__load_tools')
  assert.match(loader.description, /emulate a chip with its errors/)
  assert.match(loader.description, /run QuSpect on this machine and call mcp__quspect__show_result/)
  assert.match(loader.guidance.text, /Run on this machine first/)
})
