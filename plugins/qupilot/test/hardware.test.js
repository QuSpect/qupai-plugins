import assert from 'node:assert/strict'
import { createDecipheriv, createHash, createPrivateKey, createPublicKey, diffieHellman, generateKeyPairSync } from 'node:crypto'
import test from 'node:test'
import { origin } from '../shared/account.js'
import { actions, compiled, devices, execute, follow, HardwareError, overview, prepare, preview, reading, saveKey, status, stop, vendors } from '../shared/hardware.js'
import { circuitCode } from '../shared/qasm.js'
import { sampleData } from '../shared/sampling.js'
import { sealable, sealCredential } from '../shared/seal.js'
import { figureEvents, localRun, sourceRun } from '../adapters/dsh/web/figures.js'
import { apply } from '../adapters/dsh/index.js'
import { buildClient } from '../scripts/build-client.mjs'

const key = 'qpk_' + 'a'.repeat(16) + '_' + 's'.repeat(43)
const ids = { tenant: '11111111-1111-4111-8111-111111111111', user: '22222222-2222-4222-8222-222222222222',
  thread: '33333333-3333-4333-8333-333333333333', turn: '44444444-4444-4444-8444-444444444444',
  run: '55555555-5555-4555-8555-555555555555', job: '66666666-6666-4666-8666-666666666666' }
const bell = 'from quspect import QuantumCircuit\nqc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\nqc.measure_all()\n'
const never = new AbortController().signal
delete process.env.QUPAI_API_KEY
delete process.env.QUPAI_SERVER

// QuPai as these steps see it: each request is recorded, and answered by the first rule that names it.
function qupai(t, rules) {
  const seen = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const call = { method: init.method, path: String(url).slice(origin.length), body: init.body ? JSON.parse(init.body) : undefined,
      auth: init.headers.Authorization, redirect: init.redirect }
    seen.push(call)
    assert.ok(String(url).startsWith(origin + '/'), 'only QuPai is called')
    for (const [method, path, reply] of rules) {
      if (method === call.method && (path instanceof RegExp ? path.test(call.path) : path === call.path)) {
        const [status, body] = typeof reply === 'function' ? reply(call) : reply
        return Response.json(body ?? {}, { status })
      }
    }
    return Response.json({ type: 'urn:qupai:problem:not-found' }, { status: 404 })
  })
  return seen
}
const refused = code => error => error instanceof HardwareError && error.code === code

test('a vendor key is sealed where it is typed, for QuPai alone', async () => {
  const pair = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  const jwk = pair.publicKey.export({ format: 'jwk' })
  const secret = 'vendor-key-0123456789'
  const sealed = await sealCredential(crypto.subtle, { kid: 'k1', x: jwk.x, y: jwk.y },
    { provider: 'originq', tenant: ids.tenant, user: ids.user, secret }, 1_800_000_000_000)
  assert.ok(sealable(crypto.subtle) && !sealable(undefined))
  assert.ok(!sealed.includes(secret) && !sealed.includes(Buffer.from(secret).toString('base64url')))
  const [head, none, iv, text, tag] = sealed.split('.')
  assert.equal(none, '')
  const header = JSON.parse(Buffer.from(head, 'base64url'))
  assert.deepEqual({ alg: header.alg, enc: header.enc, kid: header.kid }, { alg: 'ECDH-ES', enc: 'A256GCM', kid: 'k1' })
  // QuPai's side: ECDH with its private key, the Concat KDF of RFC 7518 and AES-256-GCM over the header.
  const z = diffieHellman({ privateKey: createPrivateKey(pair.privateKey.export({ format: 'pem', type: 'pkcs8' })),
    publicKey: createPublicKey({ key: header.epk, format: 'jwk' }) })
  const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b }
  const cek = createHash('sha256').update(Buffer.concat([u32(1), z, u32(7), Buffer.from('A256GCM'), u32(0), u32(0), u32(256)])).digest()
  const open = createDecipheriv('aes-256-gcm', cek, Buffer.from(iv, 'base64url'))
  open.setAAD(Buffer.from(head, 'ascii'))
  open.setAuthTag(Buffer.from(tag, 'base64url'))
  const payload = JSON.parse(Buffer.concat([open.update(Buffer.from(text, 'base64url')), open.final()]).toString())
  assert.deepEqual(payload, { v: 1, provider: 'originq', tenant: ids.tenant, user: ids.user, iat: 1_800_000_000, secret })
  await assert.rejects(sealCredential(crypto.subtle, { x: jwk.x, y: jwk.y }, { provider: 'originq', tenant: ids.tenant, user: ids.user, secret }))
})

const qasmOf = (body, n = 2) => 'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[' + n + '];\ncreg c[' + n + '];\n\n' + body + '\n'
  + Array.from({ length: n }, (_, i) => 'measure q[' + i + '] -> c[' + i + '];\n').join('')
const bellQasm = qasmOf('h q[0];\ncx q[0],q[1];')

test('a local circuit becomes gate calls, or nothing when a processor could not repeat it', () => {
  assert.equal(circuitCode(bellQasm), 'qc = QuantumCircuit()\nqc.h(0).cx(0, 1).measure_all()')
  assert.equal(circuitCode(qasmOf('cu1(0.3) q[0],q[1];\nu1(1e-07) q[0];\nrz(-1.0471975511965976) q[1];\nbarrier q[0],q[1];')),
    'qc = QuantumCircuit()\nqc.cp(0.3, 0, 1).u1(1e-7, 0).rz(-1.0471975511965976, 1).barrier(0, 1).measure_all()')
  assert.ok(circuitCode(qasmOf('h q[63];', 64)))
  assert.equal(circuitCode(qasmOf('h q[0];\n'.repeat(41))).split('\n').length, 4)
  for (const [why, text] of Object.entries({
    'too wide': qasmOf('h q[0];', 65), 'too long': qasmOf('h q[0];\n'.repeat(600)), 'an unknown gate': qasmOf('foo q[0];'), 'an inherited name': qasmOf('constructor q[0];'),
    'an expression': qasmOf('rx(__import__("os")) q[0];'), 'a wire outside the register': qasmOf('h q[2];'), 'one wire twice': qasmOf('cx q[0],q[0];'),
    'a missing angle': qasmOf('rx q[0];'), 'a gate definition': qasmOf('gate g a { h a; }\ng q[0];'), 'a condition': qasmOf('if(c==1) x q[0];'),
    'a reset': qasmOf('reset q[0];'), 'a gate after a measurement': bellQasm + 'h q[0];\n', 'a qubit left out': bellQasm.replace('measure q[1] -> c[1];\n', ''),
    'crossed bits': bellQasm.replace('-> c[0]', '-> c[1]'), 'a cut text': bellQasm.slice(0, -2), 'no text': undefined,
  })) assert.equal(circuitCode(text), undefined, why)
})

test('a local card carries its circuit, seed and counts to a hardware run', () => {
  const saved = { counts: { '00': 527, '11': 497 }, shots: 1024, seed: 7, num_qubits: 2, qasm: bellQasm }
  const of = change => { const text = JSON.stringify({ ...saved, ...change }); return localRun(text, sampleData(text, 'local')) }
  assert.deepEqual(of({}), { code: circuitCode(bellQasm), shots: 1024, seed: 7, counts: saved.counts })
  for (const change of [{ qasm: undefined }, { seed: undefined }, { noise: 'depolarizing 1%' }, { truncated: true }, { counts: { '00': 1 } }]) {
    assert.equal(of(change), undefined, JSON.stringify(change))
  }
})

test('over six qubits a card carries its counts to be recorded, not a run to repeat', () => {
  const n = 10, counts = { ['0'.repeat(n)]: 527, ['1'.repeat(n)]: 497 }
  const saved = { counts, shots: 1024, num_qubits: n, qasm: qasmOf('h q[0];', n) }
  const of = value => { const text = JSON.stringify(value); return localRun(text, sampleData(text, 'local')) }
  assert.deepEqual(of(saved), { code: circuitCode(saved.qasm), shots: 1024, counts })
  const many = Object.fromEntries(Array.from({ length: 1024 }, (_, i) => [i.toString(2).padStart(60, '0'), 1]))
  assert.equal(of({ counts: many, shots: 1024, num_qubits: 60, qasm: qasmOf('h q[0];', 60) }), undefined, 'larger than QuPai takes')
})

test('a wider run is recorded, compiled in the sandbox and previewed under its job', async t => {
  const counts = { '0000000': 527, '1111111': 497 }, code = circuitCode(qasmOf('h q[0];', 7))
  const made = { status: 'preview', preview_id: ids.job, mode: 'sandbox', target: 'WK_C180', shots: 1024, compilation: { swap_count: 2, qids: [1, 2, 3, 4, 5, 6, 7] } }
  let job = [200, { id: ids.job, state: 'compiling' }], first = [202, { preview_job: { id: ids.job, state: 'compiling' } }]
  const seen = qupai(t, [
    ['POST', '/v1/threads', [201, { id: ids.thread }]],
    ['POST', `/v1/threads/${ids.thread}/tool-actions/source`, [202, { id: ids.turn }]],
    ['GET', `/v1/turns/${ids.turn}`, [200, { status: 'succeeded' }]],
    ['POST', `/v1/threads/${ids.thread}/tool-actions/preview`, () => first],
    ['GET', `/v1/threads/${ids.thread}/tool-actions/preview-jobs/${ids.job}`, () => job],
  ])
  const source = await prepare(key, { provider: 'originq', run: { code, shots: 1024, seed: 7, counts } }, never)
  assert.deepEqual(seen.find(c => c.path.endsWith('/source')).body.arguments, { code, counts })
  assert.ok(!seen.some(c => c.path.endsWith('/events')))
  const ask = () => preview(key, { provider: 'originq', ...source, target: 'WK_C180', shots: 1024 }, never)
  const next = () => compiled(key, { thread: ids.thread, job: ids.job }, never)
  assert.deepEqual(await ask(), { compiling: ids.job })
  assert.deepEqual(await next(), { compiling: ids.job })
  job = [200, { id: ids.job, state: 'ready', preview: made }]
  assert.deepEqual(await next(), { preview: ids.job, target: 'WK_C180', shots: 1024, qids: [1, 2, 3, 4, 5, 6, 7], swaps: 2 })
  job = [200, { id: ids.job, state: 'ready', preview: { ...made, preview_id: ids.run } }]
  await assert.rejects(next(), refused('unavailable'))
  job = [200, { id: ids.job, state: 'failed', error: 'no room on the device' }]
  await assert.rejects(next(), refused('preview-refused'))
  first = [403, { type: 'urn:qupai:problem:forbidden', detail: "only the member's own sign-in compiles a hardware run in the conversation's sandbox" }]
  await assert.rejects(ask(), refused('too-wide'))
  first = [503, { type: 'urn:qupai:problem:unavailable', detail: "the cloud's route cannot take the run now: no originq route you may use" }]
  await assert.rejects(ask(), refused('no-route'))
})

test('a local run goes on only when QuPai repeats the counts on its card', async t => {
  let counts = { '11': 497, '00': 527 }
  const event = (call, value) => 'id: 8\nevent: content_block_start\ndata: ' + JSON.stringify({ data: { type: 'content_block_start',
    content_block: { type: 'tool_result', tool_use_id: call, content: JSON.stringify({ counts: value }) } } }) + '\n\n'
  let request
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const path = String(url).slice(origin.length)
    if (path === '/v1/threads') return Response.json({ id: ids.thread }, { status: 201 })
    if (path.endsWith('/tool-actions/source')) {
      request = JSON.parse(init.body)
      return Response.json({ id: ids.turn }, { status: 202 })
    }
    if (path === '/v1/turns/' + ids.turn) return Response.json({ status: 'succeeded' })
    assert.equal(path, '/v1/turns/' + ids.turn + '/events')
    assert.equal(init.redirect, 'error')
    return new Response(event('source-other', { '00': 1024 }) + (counts ? event('source-' + request.request_id, counts) : ''))
  })
  const run = { code: circuitCode(bellQasm), shots: 1024, seed: 7, counts: { '00': 527, '11': 497 } }
  const again = () => prepare(key, { provider: 'originq', run }, never)
  assert.equal((await again()).call, 'source-' + request.request_id)
  assert.deepEqual(request.arguments, { code: run.code, shots: 1024, seed: 7 })
  for (const other of [{ '00': 526, '11': 498 }, { '00': 527 }, { '00': 527, '11': 496, '01': 1 }]) {
    counts = other
    await assert.rejects(again(), refused('differs'))
  }
  counts = undefined
  await assert.rejects(again(), refused('unavailable'))
  for (const bad of [[], {}, { '0x': 1 }, { '00': 0 }]) {
    await assert.rejects(prepare(key, { provider: 'originq', run: { ...run, counts: bad } }, never), refused('refused'))
  }
})

test('only an ideal sampling or an emulation of code carries what a hardware run repeats', () => {
  const args = { code: bell, shots: 1024, seed: 7, label: 'Bell', counts: { '00': 1 }, result_file: 'x.json' }
  assert.deepEqual(sourceRun('ideal', JSON.stringify(args)), { code: bell, shots: 1024, seed: 7 })
  assert.deepEqual(sourceRun('ideal', { code: bell, parameters: { theta: 0.5 } }), { code: bell, parameters: { theta: 0.5 } })
  assert.deepEqual(sourceRun('emulated', { code: bell, shots: 1024, target: 'Demo-1' }), { code: bell, shots: 1024 })
  for (const [mode, raw] of [['noisy', JSON.stringify(args)], ['circuit', JSON.stringify(args)], ['ideal', '{'], ['ideal', undefined],
    ['ideal', JSON.stringify({ qasm: 'OPENQASM 2.0;' })], ['ideal', JSON.stringify({ code: bell, qasm: 'x' })],
    ['ideal', JSON.stringify({ code: bell, shots: 0 })], ['ideal', JSON.stringify({ code: bell, seed: -1 })],
    ['ideal', JSON.stringify({ code: bell, parameters: { theta: 'pi' } })], ['ideal', JSON.stringify({ code: 'x'.repeat(65537) })]]) {
    assert.equal(sourceRun(mode, raw), undefined)
  }
  const result = JSON.stringify({ counts: { '00': 527, '11': 497 }, shots: 1024, num_qubits: 2, num_clbits: 2, truncated: false })
  const events = [
    { type: 'turn/start', seq: 1, data: { turn: 1 } },
    { type: 'tool/call', seq: 2, data: { turn: 1, callId: 'a', name: 'mcp__quspect__run_sampling', arguments: JSON.stringify(args) } },
    { type: 'tool/call', seq: 3, data: { turn: 1, callId: 'b', name: 'mcp__quspect__run_noisy_sampling', arguments: JSON.stringify(args) } },
    ...['a', 'b'].map((id, i) => ({ type: 'tool/result', seq: 4 + i, data: { turn: 1,
      message: { isError: false, source: { callId: id }, content: [{ type: 'text', text: result }] } } })),
  ]
  let state
  for (const event of events) {
    state = figureEvents.match(event).role === 'start' ? figureEvents.start({}, { event }) : figureEvents.update({ state }, { event })
  }
  assert.deepEqual(state.figures.map(f => [f.id, f.run]), [['a', { code: bell, shots: 1024, seed: 7 }], ['b', undefined]])
  // Over six qubits a hosted sampling carries its counts, which QuPai records instead of sampling again.
  const wide = n => JSON.stringify({ counts: { ['0'.repeat(n)]: 1024 }, shots: 1024, num_qubits: n, num_clbits: n, truncated: false })
  for (const [n, run] of [[6, { code: bell, shots: 1024, seed: 7 }], [7, { code: bell, shots: 1024, seed: 7, counts: { '0000000': 1024 } }]]) {
    let turn = figureEvents.start({}, { event: events[0] })
    turn = figureEvents.update({ state: turn }, { event: events[1] })
    turn = figureEvents.update({ state: turn }, { event: { type: 'tool/result', seq: 4, data: { turn: 1,
      message: { isError: false, source: { callId: 'a' }, content: [{ type: 'text', text: wide(n) }] } } } })
    assert.deepEqual(turn.figures[0].run, run)
  }
})

test('the overview says each offered vendor, whether a key is saved, and what a key is sealed for', async t => {
  const seen = qupai(t, [
    ['GET', '/v1/me', [200, { current_tenant_id: ids.tenant, user: { id: ids.user, email: 'member@example.com' } }]],
    ['GET', '/v1/credential-encryption-key', [200, { keys: [{ kty: 'EC', crv: 'P-256', use: 'enc', alg: 'ECDH-ES', kid: 'k1', x: 'X', y: 'Y' }] }]],
    ['GET', '/v1/external-credentials/logicqubit', [200, { provider: 'logicqubit', configured: true, masked_suffix: 'c0de', revision: 3, signup_url: 'https://cloud.example.com/' }]],
    ['GET', '/v1/external-credentials/originq', [200, { provider: 'originq', configured: false, signup_url: 'javascript:alert(1)' }]],
    ['GET', '/v1/external-credentials/baqis', [403, { type: 'urn:qupai:problem:feature-disabled' }]],
    ['GET', '/v1/external-credentials/tianyan', [400, { type: 'urn:qupai:problem:invalid-request' }]],
  ])
  const view = await overview(key, never)
  assert.deepEqual(view.seal, { tenant: ids.tenant, user: ids.user, key: { kid: 'k1', x: 'X', y: 'Y' } })
  assert.deepEqual(view.vendors, [
    { id: 'logicqubit', name: vendors.logicqubit.name, configured: true, suffix: 'c0de', signup: 'https://cloud.example.com/' },
    { id: 'baqis', name: vendors.baqis.name, disabled: true },
    { id: 'originq', name: vendors.originq.name, configured: false, corrected: true },
  ])
  assert.ok(!JSON.stringify(view).includes(key) && !JSON.stringify(view).includes('member@example.com'))
  assert.ok(seen.every(call => call.auth === 'Bearer ' + key && call.redirect === 'error'))
  t.mock.restoreAll()
  qupai(t, [['GET', '/v1/me', [401, {}]]])
  await assert.rejects(overview(key, never), refused('signed-out'))
})

test('this host carries a sealed key and nothing else', async t => {
  const sealed = 'aGVhZA..aXY.Y2lwaGVy.dGFn'
  let reply = [200, { provider: 'originq', configured: true, masked_suffix: 'wxyz' }]
  const seen = qupai(t, [['PUT', '/v1/external-credentials/originq', () => reply]])
  assert.deepEqual(await saveKey(key, { provider: 'originq', sealed }, never),
    { vendor: { id: 'originq', name: vendors.originq.name, configured: true, suffix: 'wxyz', corrected: true } })
  assert.deepEqual(seen[0].body, { secret_jwe: sealed })
  for (const bad of ['plain-vendor-key', 'a.b.c.d.e', 'a..b.c', undefined, 'x'.repeat(9000)]) {
    await assert.rejects(saveKey(key, { provider: 'originq', sealed: bad }, never), refused('refused'))
  }
  await assert.rejects(saveKey(key, { provider: 'ibm', sealed }, never), refused('refused'))
  await assert.rejects(saveKey(key, { provider: 'constructor', sealed }, never), refused('refused'))
  assert.equal(seen.length, 1)
  reply = [409, { type: 'urn:qupai:problem:stale-encryption-key' }]
  await assert.rejects(saveKey(key, { provider: 'originq', sealed }, never), refused('stale-key'))
  reply = [400, { type: 'urn:qupai:problem:invalid-request', detail: 'the encrypted credential does not match this request' }]
  await assert.rejects(saveKey(key, { provider: 'originq', sealed }, never), refused('clock'))
  reply = [403, { type: 'urn:qupai:problem:feature-disabled' }]
  await assert.rejects(saveKey(key, { provider: 'originq', sealed }, never), refused('disabled'))
})

test('devices are read with a short-lived token of the device service, and asked for once when there is nothing yet', async t => {
  const idle = { state: 'idle', last_attempt_at: null, retry_at: null, error: null }
  let read = [200, { provider: 'originq', configured: true, data: null, stale: false, refresh: idle }]
  const seen = qupai(t, [
    ['POST', '/v1/subsystem-tokens', [201, { token: 'device-token', expires_at: '2030-01-01T00:00:00Z' }]],
    ['GET', '/qdev-api/v1/providers/originq/devices', () => read],
    ['POST', '/qdev-api/v1/providers/originq/refresh', [202, { provider: 'originq', configured: true, data: null, stale: false, refresh: { ...idle, state: 'queued' } }]],
  ])
  assert.deepEqual(await devices(key, { provider: 'originq' }, never), { devices: null, loading: true })
  assert.deepEqual(seen.map(c => [c.method, c.path, c.auth]), [
    ['POST', '/v1/subsystem-tokens', 'Bearer ' + key],
    ['GET', '/qdev-api/v1/providers/originq/devices', 'Bearer device-token'],
    ['POST', '/qdev-api/v1/providers/originq/refresh', 'Bearer device-token'],
  ])
  assert.deepEqual(seen[0].body, { audience: 'qupai-device-catalog' })
  read = [200, { provider: 'originq', configured: true, stale: false, refresh: idle, data: [
    { target: 'WK_C180', provider: 'originq', status: 'online', online: true, num_qubits: 180, largest_connected_qubits: 171, queue_depth: 4 },
    { target: 'old', provider: 'originq', status: null, online: false, num_qubits: 72, queue_depth: null }, { target: '' }, 'junk'] }]
  seen.length = 0
  assert.deepEqual(await devices(key, { provider: 'originq' }, never), { loading: false, devices: [
    { target: 'WK_C180', online: true, qubits: 180, connected: 171, queue: 4 }, { target: 'old', online: false, qubits: 72, connected: null, queue: null }] })
  assert.equal(seen.length, 2)
  // A reading the vendor refused is said, not asked for again and again.
  read = [200, { provider: 'originq', configured: true, data: null, stale: false, refresh: { ...idle, state: 'failed', error: 'credential_invalid' } }]
  seen.length = 0
  assert.deepEqual(await devices(key, { provider: 'originq' }, never), { devices: null, loading: false, problem: 'key-invalid' })
  assert.equal(seen.length, 2)
  read = [200, { provider: 'originq', configured: false, data: null, stale: false, refresh: idle }]
  await assert.rejects(devices(key, { provider: 'originq' }, never), refused('key-needed'))
  await assert.rejects(devices(key, { provider: 'isingq' }, never), refused('refused'))
})

test('a run is prepared, previewed, confirmed and followed through the result action of its vendor', async t => {
  let turn = { status: 'running' }, preview_ = [200, { content: [], structuredContent: { result: {
    status: 'preview', preview_id: 'pv-1', target: 'WK_C180', qids: [10, 11], shots: 1000, layout_mode: 'auto', paid_machine: true,
    readout_correction_note: 'Corrected by the vendor.', compilation: { qids: [10, 11], swap_count: 0, shots: 1024, compiled_program: 'secret program' },
    baseline: { input: { code: bell } } } } }]
  let execution = [202, { id: ids.run, thread_id: ids.thread, status: 'admitted' }]
  const seen = qupai(t, [
    ['POST', '/v1/threads', [201, { id: ids.thread }]],
    ['POST', `/v1/threads/${ids.thread}/tool-actions/source`, [202, { id: ids.turn, status: 'admitted' }]],
    ['GET', `/v1/turns/${ids.turn}`, () => { const now = turn; turn = { status: 'succeeded' }; return [200, now] }],
    ['POST', `/v1/threads/${ids.thread}/tool-actions/preview`, () => preview_],
    ['POST', `/v1/threads/${ids.thread}/tool-actions`, () => execution],
  ])
  const source = await prepare(key, { provider: 'originq', run: { code: bell, shots: 1024, seed: 7 }, title: 'Hardware run' }, never)
  const request = seen.find(c => c.path.endsWith('/source')).body
  assert.deepEqual(seen[0].body, { product_id: 'qupilot', agent_id: 'pilot', title: 'Hardware run', kind: 'action' })
  assert.deepEqual({ ...request, request_id: '' }, { action_id: 'hardware-verification-originq', tool: 'quspect.run_sampling',
    arguments: { code: bell, shots: 1024, seed: 7 }, request_id: '' })
  assert.deepEqual(source, { thread: ids.thread, turn: ids.turn, call: 'source-' + request.request_id })
  assert.equal(seen.filter(c => c.path === `/v1/turns/${ids.turn}`).length, 2)

  const plan = await preview(key, { provider: 'originq', ...source, target: 'WK_C180', shots: 1000 }, never)
  assert.deepEqual(seen.at(-1).body, { source_turn_id: ids.turn, source_tool_call_id: source.call, action_id: 'hardware-verification-originq',
    arguments: { target: 'WK_C180', shots: 1000, layout_mode: 'auto', qids: [], provider: 'originq' } })
  assert.deepEqual(plan, { preview: 'pv-1', target: 'WK_C180', shots: 1024, qids: [10, 11], swaps: 0, paid: true, readout: 'Corrected by the vendor.' })
  // LogicQubit's action is the one that names no provider.
  await preview(key, { provider: 'logicqubit', ...source, target: 'Demo-1', shots: 100 }, never)
  assert.deepEqual(seen.at(-1).body.arguments, { target: 'Demo-1', shots: 100, layout_mode: 'auto', qids: [] })
  assert.equal(seen.at(-1).body.action_id, 'hardware-verification')
  preview_ = [200, { isError: true, content: [{ type: 'text', text: 'The device is offline.' }] }]
  await assert.rejects(preview(key, { provider: 'originq', ...source, target: 'WK_C180', shots: 1000 }, never),
    error => refused('preview-refused')(error) && error.detail === 'The device is offline.')
  preview_ = [202, { preview_job: { id: ids.job, state: 'compiling' } }]
  assert.deepEqual(await preview(key, { provider: 'originq', ...source, target: 'WK_C180', shots: 1000 }, never), { compiling: ids.job })
  for (const bad of [{ call: 'call_1' }, { thread: 'threads/../x' }, { target: '' }, { shots: 0 }, { provider: 'ibm' }]) {
    await assert.rejects(preview(key, { provider: 'originq', ...source, target: 'WK_C180', shots: 1000, ...bad }, never), refused('refused'))
  }

  const confirmed = { provider: 'originq', thread: ids.thread, turn: ids.turn, preview: 'pv-1', request: ids.job }
  assert.deepEqual(await execute(key, confirmed, never), { run: ids.run })
  assert.deepEqual(seen.at(-1).body, { source_turn_id: ids.turn, action_id: 'hardware-verification-originq', preview_id: 'pv-1', request_id: ids.job })
  execution = [409, { type: 'urn:qupai:problem:credential-required', provider: 'originq' }]
  await assert.rejects(execute(key, confirmed, never), refused('key-needed'))
  await assert.rejects(execute(key, { ...confirmed, request: 'again' }, never), refused('refused'))
})

test('a source is refused before QuPai is asked, and an older QuPai is named as such', async t => {
  const seen = qupai(t, [['POST', '/v1/threads', [201, { id: ids.thread }]]])
  for (const run of [undefined, { code: '' }, { qasm: 'OPENQASM 2.0;' }, { code: bell, shots: 0 }, { code: bell, seed: 1.5 }, { code: bell, parameters: [1] }]) {
    await assert.rejects(prepare(key, { provider: 'originq', run }, never), refused('refused'))
  }
  await assert.rejects(prepare(key, { provider: 'isingq', run: { code: bell } }, never), refused('refused'))
  assert.equal(seen.length, 0)
  await assert.rejects(prepare(key, { provider: 'originq', run: { code: bell } }, never), refused('unsupported'))
  assert.equal(seen.length, 2)
  t.mock.restoreAll()
  // An older QuPai refuses the conversation's kind, and no conversation is left there.
  const older = qupai(t, [['POST', '/v1/threads', [400, { type: 'urn:qupai:problem:invalid-request', detail: 'invalid JSON body: unknown field "kind"' }]]])
  await assert.rejects(prepare(key, { provider: 'originq', run: { code: bell } }, never), refused('unsupported'))
  assert.equal(older.length, 1)
  t.mock.restoreAll()
  qupai(t, [
    ['POST', `/v1/threads/${ids.thread}/tool-actions/source`, [202, { id: ids.turn }]],
    ['GET', `/v1/turns/${ids.turn}`, [200, { status: 'failed', error: 'the source tool failed: ' + key }]],
  ])
  // A thread the card already has is used again; the reason for a failure never carries the user's QuPai key.
  await assert.rejects(prepare(key, { provider: 'originq', run: { code: bell }, thread: ids.thread }, never),
    error => refused('source-failed')(error) && error.detail === undefined)
})

test('a run is read as its job says, counts and comparison only, and stopped by its job', async t => {
  let jobs = { items: [] }, turn = { status: 'running' }
  const seen = qupai(t, [
    ['GET', `/v1/turns/${ids.run}`, () => [200, turn]],
    ['GET', `/v1/turns/${ids.run}/jobs`, () => [200, jobs]],
    ['POST', `/v1/jobs/${ids.job}/cancel`, [200, { id: ids.job, cancel_requested: true }]],
  ])
  assert.deepEqual(await status(key, { run: ids.run }, never), { state: 'starting' })
  turn = { status: 'failed', error: 'Nothing was sent to Origin Quantum: the key was refused.' }
  assert.deepEqual(await status(key, { run: ids.run }, never), { state: 'failed', error: turn.error })
  turn = { status: 'succeeded' }
  jobs = { items: [{ id: ids.job, kind: 'hardware', status: 'running', cancel_requested: false,
    detail: { target: 'WK_C180', cloud_job_id: 'T-1', progress: { phase: 'queued', phase_s: 12, queue_position: 3 }, compilation: { compiled_program: 'secret program' } } }] }
  assert.deepEqual(await status(key, { run: ids.run }, never),
    { state: 'running', job: ids.job, stopping: false, phase: 'queued', position: 3, target: 'WK_C180', vendorJob: 'T-1' })
  jobs.items[0] = { ...jobs.items[0], status: 'succeeded', detail: { target: 'WK_C180',
    baseline: { result: { counts: { '00': 527, '11': 497 }, shots: 1024 } },
    hardware: { counts: { '00': 480, '11': 470, '01': 40, '10': 34 }, shots: 1024, bit_order: 'q0 first', counts_kind: 'readout_corrected_estimate' },
    comparison: { tvd: 0.0723, fidelity: 0.9412, bit_order: 'q0 first', shots: { baseline: 1024, hardware: 1024 }, top_deviations: [] } } }
  const done = await status(key, { run: ids.run }, never)
  assert.deepEqual(done, { state: 'succeeded', job: ids.job, stopping: false, target: 'WK_C180',
    hardware: { rows: [['00', 480], ['11', 470], ['01', 40], ['10', 34]], shots: 1024, corrected: true, partial: false },
    simulation: { rows: [['00', 527], ['11', 497]], shots: 1024 }, comparison: { tvd: 0.0723, fidelity: 0.9412 } })
  assert.deepEqual(await stop(key, { job: ids.job }, never), { stopping: true })
  assert.equal(seen.at(-1).path, `/v1/jobs/${ids.job}/cancel`)
  await assert.rejects(stop(key, { job: 'jobs/1' }, never), refused('refused'))
  await assert.rejects(status(key, { run: '../me' }, never), refused('refused'))
})

test('the page reaches these steps by a fixed list, signed in, and the model by none', async t => {
  const routes = new Map(), tools = []
  let record = { kind: 'grant', payload: { origin, via: 'device', secret: key, expiresAt: null } }
  apply({
    on() {}, effect(setup) { setup() }, tools: { register(tool) { tools.push(tool.name) } },
    connection: { fetch: { register(definition) { routes.set(definition.path, definition) } } },
    commands: { register() {} }, credentials: { readRecord: () => record, async deleteRecord() {} },
    authorization: { registerFlow() {}, describe: () => undefined, cancel() {}, async begin() {} },
  })
  const route = routes.get('/api/qupilot/hardware')
  assert.deepEqual(route.methods, ['POST'])
  assert.deepEqual(Object.keys(actions), ['overview', 'save-key', 'devices', 'prepare', 'preview', 'compiled', 'execute', 'status', 'stop'])
  assert.ok(!tools.some(name => /hardware|qpu|verif/i.test(name)))
  const call = (action, body, extra = '') => route.fetch(new Request(origin + route.path + extra, {
    method: 'POST', headers: action ? { 'X-QuPilot-Action': action } : {}, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  }))
  for (const bad of [call(undefined, {}), call('toString', {}), call('constructor', {}), call('status', {}, '?run=' + ids.run), call('status', '[1]'), call('status', '{')]) {
    assert.equal((await bad).status, 400)
  }
  const seen = qupai(t, [['GET', `/v1/turns/${ids.run}`, [200, { status: 'running' }]], ['GET', `/v1/turns/${ids.run}/jobs`, [200, { items: [] }]]])
  const answer = await call('status', { run: ids.run })
  assert.equal(answer.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await answer.json(), { ok: true, result: { state: 'starting' } })
  assert.deepEqual(await (await call('status', { run: 'x' })).json(), { ok: false, code: 'refused' })
  assert.deepEqual(await (await call('save-key', { provider: 'originq', sealed: 'plain-vendor-key' })).json(), { ok: false, code: 'refused' })
  const before = seen.length
  record = undefined
  assert.deepEqual(await (await call('status', { run: ids.run })).json(), { ok: false, code: 'signed-out' })
  assert.equal(seen.length, before)
})

test('the end of a run wakes its conversation through one background job of the session, with no message of the user', async t => {
  const routes = new Map(), started = [], out = [], lines = []
  let services = { jobs: { start(spec) {
    started.push(spec)
    const hooks = spec.run({ id: 'hardware-run-1', append: text => out.push(text), updateProgress: line => lines.push(line) })
    started.at(-1).hooks = hooks
    return 'hardware-run-1'
  } } }
  let live = true
  apply({
    on() {}, effect(setup) { setup() }, tools: { register() {} }, get: name => services[name],
    agents: { get: () => live ? {} : undefined },
    connection: { fetch: { register(definition) { routes.set(definition.path, definition) } } },
    commands: { register() {} }, credentials: { readRecord: () => ({ kind: 'grant', payload: { origin, via: 'device', secret: key, expiresAt: null } }), async deleteRecord() {} },
    authorization: { registerFlow() {}, describe: () => undefined, cancel() {}, async begin() {} },
  })
  const route = routes.get('/api/qupilot/hardware')
  const call = async body => (await route.fetch(new Request(origin + route.path, { method: 'POST', headers: { 'X-QuPilot-Action': 'follow' }, body: JSON.stringify(body) }))).json()
  const ended = { id: ids.job, kind: 'hardware', status: 'succeeded', cancel_requested: false, detail: { target: 'WK_C180',
    baseline: { result: { counts: { '00': 527, '11': 497 }, shots: 1024 } },
    hardware: { counts: { '00': 480, '11': 470, '01': 40, '10': 34 }, shots: 1024, counts_kind: 'readout_corrected_estimate' },
    comparison: { tvd: 0.0723, fidelity: 0.9412 } } }
  let job = { ...ended, status: 'running', detail: { target: 'WK_C180', progress: { phase: 'queued', queue_position: 3 } } }
  qupai(t, [['GET', `/v1/turns/${ids.run}`, [200, { status: 'succeeded' }]], ['GET', `/v1/turns/${ids.run}/jobs`, () => [200, { items: [job] }]]])
  const want = { session: 'session-1', run: ids.run, provider: 'originq', lang: 'zh' }
  for (const bad of [{ ...want, provider: 'ibm' }, { ...want, session: 'a b' }, { ...want, session: undefined }, { ...want, run: 'x' }]) {
    assert.deepEqual(await call(bad), { ok: false, code: 'refused' })
  }
  live = false
  assert.deepEqual(await call(want), { ok: true, result: { following: false, why: 'no-session' } })
  live = true

  // The following itself: progress while the run is out, then what the model reads.
  const end = await follow({ run: ids.run, provider: 'originq', zh: true }, { secret: async () => key, signal: never,
    progress: line => lines.push(line), pause: async () => { job = ended } })
  assert.deepEqual(lines, ['排队中，第 3 位'])
  assert.equal(end.ok, true)
  assert.match(end.text, /^真机执行结果：本源量子 · WK_C180，真机采样 1024 次（读出校正后的估计）。/)
  assert.ok(end.text.includes('测量态：模拟（1024 次），真机\n00: 527 (51.5%), 480 (46.9%)') && end.text.includes('01: 0 (0.0%), 40 (3.9%)'))
  assert.ok(end.text.includes('总变差距离 0.0723，经典分布保真度 0.9412') && !end.text.includes(key))
  assert.match(reading({ state: 'failed', target: 'WK_C180', error: 'the vendor refused the task' }, 'originq', false), /^Hardware run: the task on Origin Quantum · WK_C180 failed \(the vendor refused the task\)\. It has no counts\./)
  assert.deepEqual(await follow({ run: ids.run, provider: 'originq', zh: false }, { secret: async () => undefined, signal: never }),
    { ok: false, text: 'Hardware run: the QuPai sign-in ended, so the task is no longer followed here.' })

  // One job of the session for one run, and its end is told once.
  assert.deepEqual(await call(want), { ok: true, result: { following: true } })
  assert.equal(started.length, 1)
  assert.deepEqual([started[0].kind, started[0].owner, started[0].label], ['hardware-run', 'session-1', '真机执行 · 本源量子'])
  assert.deepEqual(await started[0].hooks.done, { status: 'completed' })
  assert.deepEqual(out, [end.text + '\n'])
  assert.deepEqual(await call(want), { ok: true, result: { following: false, told: true } })
  assert.equal(started.length, 1)
  const other = { ...want, run: ids.turn }
  services = { jobs: { start() { throw Object.assign(new Error('no controller'), { code: 'JOB_CONTROLLER_UNAVAILABLE' }) } } }
  assert.deepEqual(await call(other), { ok: true, result: { following: false, why: 'JOB_CONTROLLER_UNAVAILABLE' } })
  services = {}
  assert.deepEqual(await call(other), { ok: true, result: { following: false, why: 'no-jobs' } })
})

test('the page offers the run on the sampling card, with the key card and the confirmation', () => {
  const client = buildClient()
  for (const text of ['真机执行', '需要你的 ', '注册 Key ↗', '确认此次真机执行', '在真机执行', 'api/qupilot/hardware', 'Run on hardware', 'Get a key ↗']) {
    assert.ok(client.includes(text), text)
  }
  assert.ok(!/^(?:import|export) /m.test(client))
})
