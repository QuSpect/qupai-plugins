import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { origin } from '../shared/account.js'
import { chipAge, chipDates, chipQueue, chipState, chipTable } from '../shared/chip-text.js'
import { calibrationAge, liveData, rankingData } from '../shared/chip-data.js'
import { chipCalibration, chipProblem, chipTools, liveChips } from '../shared/chips.js'
import { HardwareError } from '../shared/hardware.js'
import { localSummary } from '../shared/local.js'
import { figureEvents } from '../adapters/dsh/web/figures.js'
import { presentChips, presentLocal } from '../adapters/native/artifacts.js'
import { buildClient, buildPreview } from '../scripts/build-client.mjs'

const key = 'qpk_' + 'c'.repeat(16) + '_' + 's'.repeat(43)
const signal = new AbortController().signal
const quick = { patience: 200, pause: 1 }
delete process.env.QUPAI_API_KEY
delete process.env.QUPAI_SERVER
const en = text => text, zh = (_, text) => text

const ago = hours => new Date(Date.now() - hours * 3600 * 1000).toISOString()
const seen = (data, { state = 'idle', error = null, stale = false, hours = 0.01, configured = true } = {}) =>
  ({ configured, data, fetched_at: data ? ago(hours) : null, stale, refresh: { state, error, last_attempt_at: null, retry_at: null } })
const device = (target, more = {}) => ({ target, provider: 'any', status: 'online', online: true, num_qubits: 4, queue_depth: 0,
  idle_eta_seconds: 0, usable_qubits: 3, largest_connected_qubits: 3, ...more })
// Made up: no vendor's calibration belongs in this repository.
const details = (more = {}) => ({ source_kind: 'hardware', provider_updated_at: '2026-01-02T03:04:05Z', qubit_ids: ['Q1', 'Q2', 'Q3'],
  couplings: [['Q1', 'Q2'], ['Q2', 'Q3'], ['Q3', 'Q9']],
  qubit_metrics: [{ id: 'Q1', t1_us: 30, t2e_us: 20, xeb_fidelity: 0.999, readout_f0: 0.98, readout_f1: 0.96, note: 'private' },
    { id: 'Q2', t1_us: 50, t2e_us: null, xeb_fidelity: 0.997, readout_f0: 0.97, readout_f1: -1 }, { id: 'Q9', t1_us: 1 }],
  coupler_metrics: [{ qubits: ['Q1', 'Q2'], cz_fidelity: 0.99 }, { qubits: ['Q2', 'Q9'], cz_fidelity: 0.5 }], ...more })

// QuPai with these keys saved. `answers` gives each device path its replies in turn; the last one stays.
function qupai(t, saved, answers = {}) {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const path = String(url).slice(origin.length), call = init.method + ' ' + path
    assert.ok(String(url).startsWith(origin + '/'), 'only QuPai is called')
    assert.equal(init.redirect, 'error')
    calls.push(call)
    const vendor = /^GET \/v1\/external-credentials\/(\w+)$/.exec(call)
    assert.equal(init.headers.Authorization, 'Bearer ' + (path.startsWith('/qdev-api/') ? 'short-lived' : key))
    if (vendor) {
      const answer = saved[vendor[1]]
      if (typeof answer === 'number') return Response.json({}, { status: answer })
      return Response.json(answer ? { configured: true, masked_suffix: 'abcd' } : { configured: false, signup_url: 'https://vendor.example/keys' })
    }
    if (call === 'POST /v1/subsystem-tokens') {
      assert.deepEqual(JSON.parse(init.body), { audience: 'qupai-device-catalog' })
      return Response.json({ token: 'short-lived' }, { status: 201 })
    }
    const list = answers[call.replace('/qdev-api/v1/providers/', '')]
    if (!list) return Response.json({}, { status: 404 })
    const reply = list.length > 1 ? list.shift() : list[0]
    return typeof reply === 'number' ? Response.json({}, { status: reply }) : Response.json(reply, { status: call.startsWith('POST') ? 202 : 200 })
  })
  return calls
}
const refused = code => error => error instanceof HardwareError && error.code === code

test('live chips come from each vendor with a saved key, online and shortest queue first', async t => {
  const calls = qupai(t, { logicqubit: true, originq: true }, {
    'GET logicqubit/devices': [seen([device('Busy', { queue_depth: 7, idle_eta_seconds: 900 }), device('Down', { online: false, queue_depth: 0 }), device('Idle')])],
    'GET originq/devices': [seen([device('W 1', { queue_depth: 2, idle_eta_seconds: null, status: 'x' }), device('bad\nname'), null])],
  })
  const { text, data } = await liveChips(key, {}, signal, quick)
  assert.deepEqual(JSON.parse(data).chips.map(chip => chip.chip), ['logicqubit/Idle', 'originq/W 1', 'logicqubit/Busy', 'logicqubit/Down'])
  assert.ok(text.includes(data))
  assert.match(text, /no key saved for BAQIS Quafu-SQC\. The user can save their own in QuPai .*never in chat\. Keys: https:\/\/vendor\.example\/keys/)
  assert.match(text, /no key saved for Tianyan/)
  assert.equal(calls.filter(call => call.startsWith('POST')).length, 1, 'a fresh reading asks no vendor again')
  assert.ok(!text.includes(key))
})

test('an old reading is asked for once and waited for, and a reading that takes too long says so', async t => {
  const old = seen([device('A', { queue_depth: 9 })], { stale: true })
  const calls = qupai(t, { logicqubit: true, baqis: true }, {
    'GET logicqubit/devices': [old, { ...old, refresh: { state: 'running' } }, seen([device('A', { queue_depth: 1 })])],
    'POST logicqubit/refresh': [{ ...old, refresh: { state: 'queued', error: null } }],
    'GET baqis/devices': [seen(null, { state: 'queued' })],
  })
  const { text, data } = await liveChips(key, {}, signal, quick)
  assert.deepEqual(JSON.parse(data).chips.map(chip => [chip.chip, chip.queue]), [['logicqubit/A', 1]])
  assert.match(text, /still reading BAQIS Quafu-SQC\. Ask again/)
  assert.deepEqual(calls.filter(call => call.includes('refresh')), ['POST /qdev-api/v1/providers/logicqubit/refresh'])
})

test('a refused key is not tried again, and one vendor in trouble does not hide the others', async t => {
  const calls = qupai(t, { logicqubit: true, baqis: true, originq: true, tianyan: 403 }, {
    'GET logicqubit/devices': [seen(null, { error: 'credential_invalid', stale: true })],
    'GET baqis/devices': [503],
    'GET originq/devices': [seen([device('W')], { error: 'query_timeout' })],
  })
  const { text, data } = await liveChips(key, {}, signal, quick)
  assert.deepEqual(JSON.parse(data).chips.map(chip => chip.chip), ['originq/W'])
  assert.match(text, /LogicalQubit refused the saved key/)
  assert.match(text, /could not read BAQIS Quafu-SQC now/)
  assert.match(text, /Origin Quantum did not answer QuPai\. An earlier reading/)
  assert.match(text, /Tianyan is not open for this QuPai account/)
  assert.ok(!calls.some(call => call.includes('refresh')))
})

test('with no saved key nothing is read, and one vendor can be asked alone', async t => {
  const calls = qupai(t, {})
  const { text, data } = await liveChips(key, { provider: 'tianyan' }, signal, quick)
  assert.equal(data, undefined)
  assert.match(text, /^No chip could be read\.\nNot read: no key saved for Tianyan/)
  assert.deepEqual(calls, ['GET /v1/external-credentials/tianyan'])
  for (const args of [{ provider: 'other' }, { provider: 'toString' }, { url: 'https://elsewhere.example' }]) await assert.rejects(liveChips(key, args, signal, quick), refused('refused'))
  assert.equal(calls.length, 1)
})

test('an ended sign-in is said as such, and no answer ever carries the key', async t => {
  qupai(t, { logicqubit: 401 })
  await assert.rejects(liveChips(key, {}, signal, quick), refused('signed-out'))
  t.mock.restoreAll()
  qupai(t, { logicqubit: true }, { 'GET logicqubit/devices': [seen([device(key)])] })
  await assert.rejects(liveChips(key, {}, signal, quick), error => refused('unavailable')(error) && !chipProblem(error).includes(key))
  assert.match(chipProblem(new HardwareError('signed-out')), /expired or was revoked/)
  assert.equal(chipProblem(new Error('private ' + key)), 'The chips could not be read.')
})

test('a calibration becomes one checked file for each chip, with its medians for the model', async t => {
  const calls = qupai(t, { logicqubit: true, baqis: true }, {
    'GET logicqubit/devices': [seen([device('Lab/One 1'), device('Sim'), device('Empty')])],
    'GET logicqubit/devices/Lab/One%201/capabilities': [seen(details(), { hours: 9 }), seen(details())],
    'POST logicqubit/devices/Lab/One%201/refresh': [{ ...seen(details(), { hours: 9 }), refresh: { state: 'running' } }],
    'GET logicqubit/devices/Sim/capabilities': [seen(details({ source_kind: 'simulation' }))],
    'GET logicqubit/devices/Empty/capabilities': [seen(null, { error: 'upstream_unavailable' })],
    'POST logicqubit/devices/Empty/refresh': [429],
    'GET baqis/devices': [seen([])],
  })
  const files = new Map()
  const text = await chipCalibration(key, { chips: ['logicqubit/Lab/One 1', 'logicqubit/Sim', 'logicqubit/Empty', 'baqis/Gone', 'logicqubit/Lab/One 1'] },
    { write: async (name, body) => { files.set(name, body); return '/results/' + name }, ranker: 'def rank_chips' }, signal, quick)
  assert.deepEqual([...files.keys()], ['chip-1-logicqubit-Lab-One-1.json', 'rank_chips.py'])
  assert.equal(files.get('rank_chips.py'), 'def rank_chips')
  assert.match(text, /^Calibration saved on this machine, with \/results\/rank_chips\.py beside it/)
  const file = JSON.parse([...files.values()][0])
  assert.equal(file.schema, 'qupilot.chip/1')
  assert.deepEqual(file.couplings, [['Q1', 'Q2'], ['Q2', 'Q3']], 'only couplers between listed qubits')
  assert.deepEqual(file.qubit_metrics.map(m => [m.id, m.readout_f1]), [['Q1', 0.96], ['Q2', null]])
  assert.deepEqual(file.coupler_metrics, [{ qubits: ['Q1', 'Q2'], cz_fidelity: 0.99 }])
  assert.doesNotMatch(files.values().next().value, /private/)
  const row = JSON.parse(text.split('\n')[1])
  assert.equal(row.file, '/results/chip-1-logicqubit-Lab-One-1.json')
  assert.deepEqual(row.medians, { t1_us: 40, t2_us: 20, single_qubit_fidelity: 0.998, cz_fidelity: 0.99, readout_fidelity_0: 0.975, readout_fidelity_1: 0.96 })
  assert.match(text, /logicqubit\/Sim is a simulator, not a chip/)
  assert.match(text, /no calibration of logicqubit\/Empty could be read/)
  assert.match(text, /no such chip: baqis\/Gone\. Use a name from live_chips/)
  assert.equal(calls.filter(call => call.includes('/refresh')).length, 2)
})

test('a calibration call names 1 to 8 known chips and nothing else', async t => {
  const calls = qupai(t, {})
  const save = { write: () => assert.fail('nothing is written'), ranker: '' }
  for (const args of [{}, { chips: [] }, { chips: 'logicqubit/A' }, { chips: ['A'] }, { chips: ['logicqubit/'] }, { chips: ['other/A'] },
    { chips: Array(9).fill('logicqubit/A') }, { chips: ['logicqubit/A'], path: '/etc' }]) await assert.rejects(chipCalibration(key, args, save, signal, quick), refused('refused'))
  assert.equal(calls.length, 0)
  assert.match(await chipCalibration(key, { chips: ['logicqubit/A'] }, save, signal, quick), /^No calibration was saved\.\nNot read: no key saved for LogicalQubit/)
  const [live, calibration] = chipTools
  assert.match(live.description, /Read only: it starts no job and costs nothing/)
  assert.equal(calibration.inputSchema.properties.chips.maxItems, 8)
})

const ranked = (chip, fidelity, more = {}) => ({ chip, online: true, queue: 3, idle_eta_seconds: 240, calibrated_at: '2026-01-02T03:04:05Z',
  read_at: '2026-01-02T09:00:00Z', estimated_fidelity: fidelity, two_qubit_gates: 2, depth: 7, physical_qubits: ['Q1', 'Q2', 'Q3'], assumed: 0, ...more })
const ranking = (more = {}) => JSON.stringify({ circuit: 'ghz3', num_qubits: 3, quspect: '0.6.4',
  ranking: [ranked('logicqubit/A', 0.91), ranked('originq/B', 0.84, { online: false, queue: null, idle_eta_seconds: null, assumed: 1 })],
  unplaced: [{ chip: 'baqis/C', reason: '3 qubits needed, 2 usable' }], ...more })

test('a card draws only a complete list or ranking', () => {
  const data = rankingData(ranking())
  assert.equal(data.ranked, true)
  assert.deepEqual(data.rows.map(row => [row.target, row.vendor.en, row.fidelity, row.day]), [['A', 'LogicalQubit', 0.91, '2026-01-02'], ['B', 'Origin Quantum', 0.84, '2026-01-02']])
  assert.deepEqual(data.left, [{ chip: 'baqis/C', reason: '3 qubits needed, 2 usable' }])
  for (const rows of [[], [ranked('logicqubit/A', 1.2)], [ranked('logicqubit/A', null)], [ranked('A', 0.9)], [ranked('logicqubit/A', 0.9), ranked('logicqubit/A', 0.8)],
    [ranked('logicqubit/A', 0.9, { two_qubit_gates: -1 })], [ranked('logicqubit/A', 0.9, { physical_qubits: 'Q1' })]]) assert.equal(rankingData(ranking({ ranking: rows })), null)
  assert.equal(liveData('{'), null)
  assert.equal(liveData(JSON.stringify({ chips: [] })), null)
  assert.equal(liveData(ranking()), null)
  assert.equal(liveData(JSON.stringify({ chips: [{ chip: 'later/X', online: 'yes' }] })).rows[0].online, null)
})

test('state, queue and wait read the same on the card and the page', () => {
  assert.deepEqual([true, false, null].map(online => chipState({ online }, en)), ['Online', 'Offline', 'Unknown'])
  assert.deepEqual([{ queue: 0, wait: 0 }, { queue: 1200, wait: 40 }, { queue: 3, wait: 600 }, { queue: null, wait: 7200 }, { queue: null, wait: 0 }, { queue: null, wait: null }]
    .map(row => chipQueue(row, en)), ['0', '1,200 · ≈ under 1 min', '3 · ≈ 10 min', '≈ 2 h', 'Free', '–'])
  assert.equal(chipQueue({ queue: 3, wait: 600 }, zh), '3 · ≈ 10 分钟')
  assert.equal(chipTable(rankingData(ranking()), ','), 'chip,online,estimated_fidelity,two_qubit_gates,physical_qubits,queue,idle_eta_seconds,calibrated,calibration_age_days\n'
    + 'logicqubit/A,true,0.91,2,Q1 Q2 Q3,3,240,2026-01-02,0\noriginq/B,false,0.84,2,Q1 Q2 Q3,,,2026-01-02,0')
})

test('an old calibration is marked and never passes for the chip today, and a missing date is said', async t => {
  assert.deepEqual([['2026-01-02 23:59:59', '2026-01-03T00:10:00Z'], ['2025-12-01', '2026-01-02T09:00:00Z'], ['2026-01-05', '2026-01-02T09:00:00Z'], [null, '2026-01-02'], ['soon', '2026-01-02']]
    .map(dates => calibrationAge(...dates)), [1, 32, 0, null, null])
  const data = rankingData(ranking({ ranking: [ranked('logicqubit/A', 0.91, { calibrated_at: null }), ranked('tianyan/B', 0.9, { calibrated_at: '2025-12-26' }), ranked('tianyan/C', 0.95, { calibrated_at: '2025-12-25' })] }))
  assert.deepEqual(data.rows.map(row => [row.age, row.old]), [[null, false], [7, false], [8, true]])
  assert.deepEqual(data.rows.map(row => chipAge(row, en)), [null, '7 days old', '8 days old'])
  assert.deepEqual(chipDates(data.rows, en), ['⚠ Calibrated more than a week before it was read, so the chip may have changed: C. Placed below the online chips with a recent calibration.', 'The vendor gives no calibration date for A.'])
  assert.deepEqual(chipDates(rankingData(ranking()).rows, en), [])
  assert.match(localSummary({ chips: data }), /tianyan\/C 95\.0% \(calibrated 8 days before it was read\)\n⚠ [^\n]+\nThe vendor gives no calibration date for A\./)
  qupai(t, { logicqubit: true }, { 'GET logicqubit/devices': [seen([device('New'), device('Old'), device('Undated')])],
    'GET logicqubit/devices/New/capabilities': [seen(details({ provider_updated_at: ago(30) }))],
    'GET logicqubit/devices/Old/capabilities': [seen(details({ provider_updated_at: ago(24 * 90) }))],
    'GET logicqubit/devices/Undated/capabilities': [seen(details({ provider_updated_at: null }))] })
  const text = await chipCalibration(key, { chips: ['logicqubit/New', 'logicqubit/Old', 'logicqubit/Undated'] }, { write: async file => file, ranker: '' }, signal, quick)
  const ages = text.split('\n').filter(line => line.startsWith('{')).map(line => JSON.parse(line).calibration_age_days)
  assert.ok(ages[0] <= 2 && ages[1] >= 89 && ages[2] === null, String(ages))
  assert.match(text, /\nOld calibration, so its estimate says little about the chip today: logicqubit\/Old \((89|90|91) days\)\. Prefer/)
  assert.doesNotMatch(chipTools[1].description, /today/)
})

test('DSH draws live chips and a ranking as tables that offer no hardware run', () => {
  const at = (type, seq, data) => ({ type, seq, data: { turn: 1, ...data } })
  const call = (id, name, seq) => at('tool/call', seq, { callId: id, name: 'mcp__quspect__' + name, arguments: '{"code":"qc.h(0)"}' })
  const result = (id, seq, quspect) => at('tool/result', seq, { message: { isError: false, source: { callId: id }, content: [{ type: 'text', text: 'said' }] }, meta: { quspect } })
  const draw = events => events.reduce((state, event) => figureEvents.update({ state }, { event }), figureEvents.start(null, { event: at('turn/start', 1, {}) })).figures
  const chips = JSON.stringify({ chips: [{ chip: 'logicqubit/A', online: true, queue: 0 }] })
  const figures = draw([call('a', 'live_chips', 2), result('a', 3, { version: 1, kind: 'chips', chips }),
    call('b', 'show_result', 4), result('b', 5, { version: 1, kind: 'local', ranking: ranking() })])
  assert.deepEqual(figures.map(f => [f.kind, f.ranked, f.run]), [['chips', false, undefined], ['chips', true, undefined]])
  assert.deepEqual(draw([call('a', 'live_chips', 2), result('a', 3, { version: 1, kind: 'local', ranking: ranking() })]), [])
  assert.deepEqual(draw([call('c', 'chip_calibration', 2), result('c', 3, { version: 1, kind: 'chips', chips })]), [])
  const bundle = buildClient()
  assert.match(bundle, /Best chip/)
  assert.match(bundle, /data\.kind !== 'counts'/)
})

test('the native clients save calibrations and the ranking page privately, and say live chips as text', async t => {
  const home = mkdtempSync(join(tmpdir(), 'QuPilot chips '))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  qupai(t, { logicqubit: true }, { 'GET logicqubit/devices': [seen([device('A')])], 'GET logicqubit/devices/A/capabilities': [seen(details())] })
  const options = { secret: key, home, signal, ranker: 'def rank_chips' }
  assert.match((await presentChips('live_chips', {}, options)).content[0].text, /logicqubit\/A[\s\S]*short table\.$/)
  assert.equal(existsSync(join(home, '.qupilot/results')), false)
  const said = (await presentChips('chip_calibration', { chips: ['logicqubit/A'] }, options)).content[0].text
  const { file } = JSON.parse(said.split('\n')[1])
  assert.ok(file.startsWith(join(home, '.qupilot/results/')))
  assert.equal(JSON.parse(readFileSync(file)).chip, 'logicqubit/A')
  assert.equal(readFileSync(join(file, '../rank_chips.py'), 'utf8'), 'def rank_chips')
  if (process.platform !== 'win32') assert.equal(statSync(file).mode & 0o777, 0o600)
  const path = join(home, 'ranking.json')
  writeFileSync(path, ranking())
  const shown = (await presentLocal({ ranking: path }, { home, template: buildPreview() })).content[0].text
  assert.match(shown, /^Local QuSpect run\./)
  const page = readFileSync(shown.split('\n').at(-1), 'utf8')
  const payload = JSON.parse(Buffer.from(/atob\('([A-Za-z0-9+/=]+)'\)/.exec(page)[1], 'base64').toString())
  assert.deepEqual(payload.chips.rows.map(row => row.target), ['A', 'B'])
  writeFileSync(path, ranking({ ranking: [] }))
  await assert.rejects(presentLocal({ ranking: path }, { home, template: buildPreview() }))
})
