import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { Gateway } from '../adapters/dsh/gateway.js'
import { figureEvents } from '../adapters/dsh/web/figures.js'
import { present } from '../adapters/native/artifacts.js'
import { buildClient, buildPreview } from '../scripts/build-client.mjs'
import { origin } from '../shared/account.js'
import { sampleData } from '../shared/sampling.js'
import { chipLine, chipTitle, chipUnder, dotGrid, isMistake, ofHundred, versusData, versusText, versusWords } from '../shared/versus.js'
import { questions } from '../shared/questions.js'

const secret = 'qpk_' + 'v'.repeat(16) + '_' + 's'.repeat(43)
delete process.env.QUPAI_API_KEY
delete process.env.QUPAI_SERVER
const en = text => text, zh = (_, text) => text
const coins = { emulated: true, device: { name: 'Demo-1', calibrated_at: '2026-01-02 03:04:05' }, as_calibrated: true, noise_scale: 1,
  shots: 1000, seed: 7, num_clbits: 3, truncated: false, counts: { '000': 480, '111': 430, '001': 50, '110': 40 } }
const ideal = { counts: { '000': 514, '111': 486 }, shots: 1000 }

test('right is what a perfect computer gives too, and an unclear case makes no claim', () => {
  const rows = Object.entries(coins.counts)
  assert.deepEqual(versusData(rows, 1000, 3, ideal), { states: ['000', '111'], right: 910, shots: 1000, perfect: 1000, total: 1000 })
  // The chip never gave the answer.
  assert.equal(versusData([['001', 1000]], 1000, 3, { counts: { '101': 1000 }, shots: 1000 }).right, 0)
  // Every outcome is possible, but one is the likely answer.
  const search = { counts: { '111': 939, '000': 9, '001': 9, '010': 9, '011': 9, '100': 9, '101': 9, '110': 7 }, shots: 1000 }
  assert.deepEqual(versusData([['111', 668], ['000', 332]], 1000, 3, search), { answer: '111', right: 668, shots: 1000, perfect: 939, total: 1000 })
  for (const [name, given] of Object.entries({
    'no likely answer': { counts: { '00': 250, '01': 250, '10': 250, '11': 250 }, shots: 1000 },
    'a fair coin': { counts: { 0: 505, 1: 495 }, shots: 1000 },
    'too few runs': { counts: { '000': 50 }, shots: 50 }, 'counts that do not add up': { counts: { '000': 900 }, shots: 1000 },
    'another width': { counts: { '00': 1000 }, shots: 1000 }, 'not a count': { counts: { '000': '1000' }, shots: 1000 },
    'markup': { counts: { '<b>': 1000 }, shots: 1000 }, nothing: undefined, list: { counts: [1000], shots: 1000 } })) {
    const bits = Object.keys(given?.counts ?? { '000': 1 })[0].length
    assert.equal(versusData([['0'.repeat(bits), 1000]], 1000, name === 'another width' || name === 'markup' ? 3 : bits, given), undefined, name)
  }
})

test('the bars mark the same runs as the dots', () => {
  assert.deepEqual(['000', '111', '001'].map(state => isMistake({ states: ['000', '111'] }, state)), [false, false, true])
  assert.deepEqual(['111', '000'].map(state => isMistake({ answer: '111' }, state)), [false, true])
  assert.equal(isMistake(undefined, '001'), false)
})

test('a hundred is only ever every run', () => {
  assert.deepEqual([[1000, 1000], [999, 1000], [9999, 10000], [868, 1000], [1, 10000], [0, 1000]].map(pair => ofHundred(...pair)), [100, 99, 99, 87, 1, 0])
  assert.equal(dotGrid(87).filter(dot => dot.right).length, 87)
  assert.equal(new Set(dotGrid(0).map(dot => dot.x + ' ' + dot.y)).size, 100)
})

test('the words name both numbers, say what right means and never call the chip used', () => {
  const v = versusData(Object.entries(coins.counts), 1000, 3, ideal)
  assert.equal(versusWords(v, en).chip, '910 of 1,000 runs right')
  assert.equal(versusWords(v, zh).chip, '1,000 次中 910 次正确')
  assert.equal(versusWords({ answer: '111', right: 668, shots: 1000, perfect: 939, total: 1000 }, zh).perfect, '1,000 次中 939 次得到 111')
  assert.match(versusText(v, { name: 'Demo-1' }), /perfect computer: 1,000 of 1,000 runs right\. On Demo-1, emulated: 910 of 1,000 runs right\..*emulated, not used\.$/)
})

test('an example chip never reads as a real one', () => {
  const v = versusData(Object.entries(coins.counts), 1000, 3, ideal)
  const chip = { name: 'Example chip, 16 qubits', example: true, changed: false }
  assert.match(versusText(v, chip), /On an example chip, emulated: .*made-up example with typical error rates, not a real one\.$/)
  assert.deepEqual([chipTitle(chip, en), chipTitle(chip, zh)], ['Example chip, emulated', '示例芯片（仿真）'])
  assert.deepEqual([chipLine(chip, en), chipLine(chip, zh), chipLine({ name: 'Demo-1' }, en)], ['Emulated · example chip', '芯片仿真 · 示例芯片', 'Emulated chip · Demo-1'])
  assert.equal(chipUnder({ ...chip, changed: true }, en), 'Made up, with typical error rates · noise changed')
  assert.deepEqual([chipTitle({ name: 'Demo-1' }, en), chipUnder({ name: 'Demo-1', changed: true }, en)], ['Real chip, emulated', 'Demo-1 · not as calibrated'])
  // The two questions the example answers do not promise a real chip.
  for (const q of questions.slice(0, 2)) assert.doesNotMatch([q.en, q.why.en, q.zh, q.why.zh].join(' '), /real|真实/)
})

test('only an emulated chip is compared', () => {
  const text = JSON.stringify({ ...coins, ideal })
  assert.equal(sampleData(text, 'emulated').versus.right, 910)
  assert.equal(sampleData(JSON.stringify(coins), 'emulated').versus, undefined)
  for (const mode of ['ideal', 'noisy']) assert.equal(sampleData(text, mode).versus, undefined)
  const { emulated, device, ...plain } = coins
  assert.equal(sampleData(JSON.stringify({ ...plain, noise: 'mine', ideal }), 'local')?.versus, undefined)
})

// QuPai with an emulator and a sampler; `answers` decides what the sampler says.
function service(t, answers) {
  const calls = []
  const tools = new Map(), scoped = new Map()
  for (const registry of [tools, scoped]) registry.register = tool => { registry.set(tool.name, tool); return () => registry.delete(tool.name) }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (init.method !== 'POST') return new Response(null, { status: 405 })
    const message = JSON.parse(init.body), answer = result => Response.json({ jsonrpc: '2.0', id: message.id, result })
    if (message.method === 'initialize') return answer({ protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'x', version: '1' } })
    if (message.id === undefined) return new Response(null, { status: 202 })
    const fields = names => ({ type: 'object', properties: Object.fromEntries(names.map(name => [name, {}])) })
    if (message.method === 'tools/list') return answer({ tools: [
      { name: 'emulate_on_device', inputSchema: fields(['device', 'code', 'qasm', 'shots', 'seed', 'parameters', 'noise_scale', 'label']) },
      { name: 'run_sampling', inputSchema: fields(['code', 'qasm', 'shots', 'seed', 'parameters', 'label', 'counts', 'result_file']) }] })
    calls.push(message.params)
    const said = message.params.name === 'emulate_on_device' ? coins : answers(message.params.arguments)
    if (said === null) return new Response('down', { status: 503 })
    return answer(typeof said === 'string' ? { isError: true, content: [{ type: 'text', text: said }] } : { content: [{ type: 'text', text: JSON.stringify(said) }] })
  })
  const agent = { ctx: { tools: scoped }, session: {} }
  const gateway = new Gateway({ tools, on() {}, get() {}, credentials: { readRecord: () => ({ kind: 'grant', payload: { origin, secret, via: 'device' } }) } })
  const emulate = async args => {
    await gateway.load(['emulate_on_device'], agent)
    const tool = scoped.get('mcp__quspect__emulate_on_device'), text = await tool.execute(args, { agent, signal: new AbortController().signal })
    return { text, blocks: tool.output.render(args, text) }
  }
  return { calls, emulate }
}

test('an emulation brings the same circuit without noise, once for a whole noise study', async t => {
  const { calls, emulate } = service(t, () => ({ ...ideal, truncated: false, seed: 7 }))
  const { text, blocks } = await emulate({ device: 'x/Demo-1', code: 'qc', label: 'coins' })
  assert.deepEqual(JSON.parse(text), { ...coins, ideal })
  // The shots and the seed the emulator really used, and nothing of the chip.
  assert.deepEqual(calls[1], { name: 'run_sampling', arguments: { code: 'qc', shots: 1000, seed: 7 } })
  assert.match(blocks.at(-1).text, /910 of 1,000 runs right/)
  await emulate({ device: 'x/Demo-1', code: 'qc', noise_scale: 2 })
  assert.deepEqual(calls.map(call => call.name), ['emulate_on_device', 'run_sampling', 'emulate_on_device'])
  await emulate({ device: 'x/Demo-1', code: 'other', parameters: { a: 1 } })
  assert.deepEqual(calls.at(-1).arguments, { code: 'other', parameters: { a: 1 }, shots: 1000, seed: 7 })
})

for (const [name, answers] of [['refused', () => 'too large'], ['down', () => null], ['too wide to compare', () => ({ counts: Object.fromEntries(Array.from({ length: 65 }, (_, i) => [i, 1])), shots: 65, truncated: false })]]) {
  test('without a perfect run (' + name + ') the emulation is given as it came', async t => {
    const { text, blocks } = await service(t, answers).emulate({ device: 'x/Demo-1', code: 'qc' })
    assert.deepEqual(JSON.parse(text), coins)
    assert.equal(blocks.length, 1)
  })
}

test('the card and the offline page both get the comparison, also when a conversation is reopened', async t => {
  const home = mkdtempSync(join(tmpdir(), 'QuPilot versus '))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const text = JSON.stringify({ ...coins, ideal })
  const at = (type, seq, data) => ({ type, seq, data: { turn: 1, ...data } })
  const [figure] = [at('tool/call', 2, { callId: 'a', name: 'mcp__quspect__emulate_on_device', arguments: '{}' }),
    at('tool/result', 3, { message: { isError: false, source: { callId: 'a' }, content: [{ type: 'text', text }] } })]
    .reduce((state, event) => figureEvents.update({ state }, { event }), figureEvents.start(null, { event: at('turn/start', 1, {}) })).figures
  assert.equal(figure.versus.right, 910)
  const said = (await present('emulate_on_device', {}, { content: [{ type: 'text', text }] }, { home, template: buildPreview() })).content[0].text
  assert.match(said, /910 of 1,000 runs right/)
  const page = readFileSync(said.split('\n').at(-3), 'utf8')
  assert.deepEqual(JSON.parse(Buffer.from(/atob\('([A-Za-z0-9+/=]+)'\)/.exec(page)[1], 'base64').toString()).sample.versus, figure.versus)
})

test('the questions are in both languages, in the panel and in both guides', () => {
  assert.ok(questions.length >= 3)
  const bundle = buildClient()
  for (const { en: text, zh: other, why } of questions) {
    assert.ok(why.en && why.zh && bundle.includes(text) && bundle.includes(other))
    assert.ok(readFileSync(new URL('../README.md', import.meta.url), 'utf8').includes(text), text)
    assert.ok(readFileSync(new URL('../docs/README.zh-CN.md', import.meta.url), 'utf8').includes(other), other)
  }
})
