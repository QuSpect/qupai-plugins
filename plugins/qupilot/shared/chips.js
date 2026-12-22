import { setTimeout as delay } from 'node:timers/promises'
import { origin } from './account.js'
import { calibrationAge, oldCalibration, vendorNames } from './chip-data.js'
import { ask, deviceBase, deviceToken, HardwareError, refusal, vendors } from './hardware.js'
import { natural, record } from './sampling.js'

// What only QuPai can tell this machine about real chips: which are online now, how long their queues are and
// how each was last calibrated, read with the user's own key for each vendor. QuPai keeps the readings; nothing
// is simulated or compiled there. Choosing a chip for a circuit is a calculation, and runs on this machine
// (skills/real-chips/scripts/rank_chips.py).
const providers = Object.keys(vendors)
const chipId = { type: 'string', pattern: '^[a-z]+/.+$', maxLength: 240 }

export const chipTools = Object.freeze([{
  name: 'live_chips',
  description: 'List the real quantum chips the user can reach through QuPai, read now with the user’s own saved vendor keys: online or not, '
    + 'qubits, tasks waiting and the vendor’s estimate of the wait. Read only: it starts no job and costs nothing. Without a saved key for a vendor '
    + 'it says so. To choose the best chip for a circuit, call chip_calibration for the candidates next and rank them on this machine as the '
    + 'real-chips skill describes.',
  inputSchema: {
    type: 'object', additionalProperties: false,
    properties: { provider: { type: 'string', enum: providers, description: 'One vendor. Leave it out for all of them.' } },
  },
}, {
  name: 'chip_calibration',
  description: 'Save the latest published calibration of up to 8 real chips as JSON files on this machine: couplers, T1, T2, and the gate, CZ and readout '
    + 'fidelities of every qubit. The answer gives each file, its medians and how old the calibration is: some vendors’ are months old. Read only. rank_chips.py, saved beside them, finds the best chip and qubits '
    + 'for a circuit on this machine: see the real-chips skill.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: ['chips'],
    properties: { chips: { type: 'array', minItems: 1, maxItems: 8, items: chipId, description: 'Names from live_chips, such as logicqubit/<device>.' } },
  },
}])

const counted = n => natural(n) ? n : null
const finite = n => Number.isFinite(n) && n >= 0 ? n : null
const label = v => typeof v === 'string' && v.length > 0 && v.length <= 256 && !/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(v)
const day = v => typeof v === 'string' && Number.isFinite(Date.parse(v)) ? v : null
const working = seen => ['queued', 'running'].includes(seen.refresh?.state)
const sixHours = 6 * 3600 * 1000

// A reading is a vendor's few requests with the user's key. One that is fresh is used as it is; an old one is
// asked for again, and waited for a short while. A refused key is not tried again until the user changes it.
async function observe(link, path, due, signal, { patience = 20000, pause = 1000 } = {}) {
  const call = (method, at) => ask(link.secret, method, at, undefined, signal, { base: deviceBase, bearer: link.bearer })
  const until = Date.now() + patience
  let answer = await call('GET', path.read)
  if (answer.status !== 200 || !record(answer.data)) throw refusal(answer, link.secret)
  let seen = answer.data
  if (seen.configured === true && !working(seen) && seen.refresh?.error !== 'credential_invalid' && due(seen)) {
    const asked = await call('POST', path.refresh)
    if ([200, 202].includes(asked.status) && record(asked.data)) seen = asked.data
  }
  while (seen.configured === true && working(seen) && Date.now() < until) {
    await delay(pause, undefined, { signal })
    answer = await call('GET', path.read)
    if (answer.status !== 200 || !record(answer.data)) break
    seen = answer.data
  }
  return seen
}

const stale = seen => seen.stale === true || !Array.isArray(seen.data)
const reasonOf = error => error === 'credential_invalid' ? 'key_invalid' : 'vendor_unavailable'

// Each vendor's machines, or why they were not read. One vendor's trouble never hides another's.
async function catalogs(secret, names, signal, timing) {
  const saved = await Promise.all(names.map(name => ask(secret, 'GET', '/v1/external-credentials/' + name, undefined, signal)))
  const signedOut = saved.find(answer => answer.status === 401)
  if (signedOut) throw refusal(signedOut, secret)
  const open = [], left = []
  names.forEach((name, i) => {
    const { status, data } = saved[i]
    if (status === 200 && data?.configured === true) open.push(name)
    else if (status === 200) left.push({ provider: name, reason: 'no_key', ...signup(data) })
    else if (status === 403) left.push({ provider: name, reason: 'disabled' })
    else if (status >= 500) left.push({ provider: name, reason: 'unavailable' })
    else if (names.length === 1) left.push({ provider: name, reason: 'not_offered' })
  })
  if (!open.length) return { rows: new Map(), left }
  const link = { secret, bearer: await deviceToken(secret, signal) }
  const rows = new Map()
  await Promise.all(open.map(async name => {
    const at = '/v1/providers/' + name
    let seen
    try { seen = await observe(link, { read: at + '/devices', refresh: at + '/refresh' }, stale, signal, timing) }
    catch (error) {
      if (!(error instanceof HardwareError) || error.code === 'signed-out') throw error
      left.push({ provider: name, reason: 'unavailable' })
      return
    }
    for (const d of Array.isArray(seen.data) ? seen.data : []) {
      if (!record(d) || !label(d.target) || d.target.length > 200) continue
      rows.set(name + '/' + d.target, {
        chip: name + '/' + d.target, online: typeof d.online === 'boolean' ? d.online : null,
        qubits: counted(d.num_qubits), largest_connected: counted(d.largest_connected_qubits),
        queue: counted(d.queue_depth), idle_eta_seconds: counted(d.idle_eta_seconds), read_at: day(seen.fetched_at),
      })
    }
    if (seen.refresh?.error) left.push({ provider: name, reason: reasonOf(seen.refresh.error) })
    else if (seen.configured !== true) left.push({ provider: name, reason: 'no_key' })
    else if (!Array.isArray(seen.data)) left.push({ provider: name, reason: 'still_reading' })
  }))
  left.sort((a, b) => names.indexOf(a.provider) - names.indexOf(b.provider))
  return { rows, left, link }
}

function signup(data) {
  try {
    const url = new URL(data.signup_url)
    if (url.protocol === 'https:' && !url.username && !url.password) return { signup: url.href }
  } catch { /* the vendor gives no page */ }
  return {}
}

const why = {
  no_key: v => 'no key saved for ' + v + '. The user can save their own in QuPai (' + origin + '), never in chat',
  key_invalid: v => v + ' refused the saved key. The user can replace it in QuPai (' + origin + ')',
  vendor_unavailable: v => v + ' did not answer QuPai. An earlier reading, if there is one, is given with its time',
  still_reading: v => 'QuPai is still reading ' + v + '. Ask again in a moment',
  unavailable: v => 'QuPai could not read ' + v + ' now',
  disabled: v => v + ' is not open for this QuPai account',
  not_offered: v => v + ' is not offered by this QuPai',
  unknown_chip: v => 'no such chip: ' + v + '. Use a name from live_chips',
  simulator: v => v + ' is a simulator, not a chip',
  no_calibration: v => 'no calibration of ' + v + ' could be read',
}
const explain = ({ provider, chip, reason, signup: page }) => why[reason](chip ?? vendorNames[provider].en) + (page ? '. Keys: ' + page : '') + '.'

const order = (a, b) => (b.online === true) - (a.online === true) || (a.queue ?? Infinity) - (b.queue ?? Infinity) || a.chip.localeCompare(b.chip)

export async function liveChips(secret, args, signal, timing) {
  const { provider, ...rest } = record(args) ? args : {}
  if (Object.keys(rest).length || (provider !== undefined && !providers.includes(provider))) throw new HardwareError('refused', 'Unknown argument for live_chips.')
  const { rows, left } = await catalogs(secret, provider === undefined ? providers : [provider], signal, timing)
  const chips = [...rows.values()].sort(order)
  const data = guarded(JSON.stringify({ chips }), secret)
  const text = [chips.length ? 'Real chips, read by QuPai with the user’s own vendor keys. queue is the number of tasks waiting, idle_eta_seconds the vendor’s own '
    + 'estimate until the chip is free, null not known.\n' + data : 'No chip could be read.', ...left.map(item => 'Not read: ' + explain(item))].join('\n')
  return { text, ...(chips.length ? { data } : {}) }
}

const metric = (m, names) => Object.fromEntries(names.map(name => [name, finite(m[name])]))
function median(values) {
  const known = values.filter(v => v !== null && v !== undefined).sort((a, b) => a - b)
  if (!known.length) return null
  const half = known.length >> 1
  return +(known.length % 2 ? known[half] : (known[half - 1] + known[half]) / 2).toPrecision(6)
}

// Only the fields the ranking reads, each checked: the file is data for a script, and names nothing but this chip.
function calibrationFile(row, seen) {
  const d = seen.data
  if (!record(d) || !Array.isArray(d.qubit_ids) || !d.qubit_ids.length || d.qubit_ids.length > 4096 || !d.qubit_ids.every(label)) return null
  const ids = new Set(d.qubit_ids)
  const pair = p => Array.isArray(p) && p.length === 2 && p[0] !== p[1] && p.every(q => ids.has(q))
  const list = v => Array.isArray(v) ? v.filter(record) : []
  const couplings = Array.isArray(d.couplings) ? d.couplings.filter(pair) : []
  const qubit_metrics = list(d.qubit_metrics).filter(m => ids.has(m.id))
    .map(m => ({ id: m.id, ...metric(m, ['t1_us', 't2e_us', 't2star_us', 'xeb_fidelity', 'single_qubit_gate_fidelity', 'readout_f0', 'readout_f1']) }))
  const coupler_metrics = list(d.coupler_metrics).filter(m => pair(m.qubits)).map(m => ({ qubits: m.qubits, ...metric(m, ['cz_fidelity']) }))
  const file = { schema: 'qupilot.chip/1', ...row, calibrated_at: day(d.provider_updated_at), read_at: day(seen.fetched_at),
    qubit_ids: d.qubit_ids, couplings, qubit_metrics, coupler_metrics }
  const of = name => median(qubit_metrics.map(m => m[name]))
  return { file, summary: {
    chip: row.chip, online: row.online, queue: row.queue, idle_eta_seconds: row.idle_eta_seconds, calibrated_at: file.calibrated_at,
    calibration_age_days: calibrationAge(file.calibrated_at, file.read_at), read_at: file.read_at,
    usable_qubits: ids.size, couplers: couplings.length,
    medians: { t1_us: of('t1_us'), t2_us: of('t2e_us'), single_qubit_fidelity: median(qubit_metrics.map(m => m.xeb_fidelity ?? m.single_qubit_gate_fidelity)),
      cz_fidelity: median(coupler_metrics.map(m => m.cz_fidelity)), readout_fidelity_0: of('readout_f0'), readout_fidelity_1: of('readout_f1') },
  } }
}

// `write` puts one file where this client keeps results and returns its path. `ranker` is the ranking script of the
// real-chips skill: it goes beside the calibrations, so a client that guards the plugin's own folder asks nothing.
export async function chipCalibration(secret, args, { write, ranker }, signal, timing) {
  const { chips, ...rest } = record(args) ? args : {}
  if (Object.keys(rest).length || !Array.isArray(chips) || !chips.length || chips.length > 8
    || !chips.every(chip => label(chip) && providers.includes(chip.split('/')[0]) && chip.indexOf('/') < chip.length - 1)) {
    throw new HardwareError('refused', 'Give 1 to 8 chip names from live_chips, such as logicqubit/<device>.')
  }
  const wanted = [...new Set(chips)]
  const names = [...new Set(wanted.map(chip => chip.split('/')[0]))]
  const { rows, left, link } = await catalogs(secret, names, signal, timing)
  const shut = new Set(left.map(item => item.provider))
  const read = await Promise.all(wanted.map(async chip => {
    const provider = chip.split('/')[0], row = rows.get(chip)
    if (!row) return shut.has(provider) ? null : { chip, reason: 'unknown_chip' }
    const at = '/v1/providers/' + provider + '/devices/' + chip.slice(provider.length + 1).split('/').map(encodeURIComponent).join('/')
    // A reading of the last hours is the vendor's latest. How long ago the chip itself was calibrated is another matter.
    const old = seen => !record(seen.data) || !(Date.now() - Date.parse(seen.fetched_at) < sixHours)
    try {
      const seen = await observe(link, { read: at + '/capabilities', refresh: at + '/refresh' }, old, signal, timing)
      if (seen.data?.source_kind === 'simulation') return { chip, reason: 'simulator' }
      return calibrationFile(row, seen) ?? { chip, reason: 'no_calibration' }
    } catch (error) {
      if (!(error instanceof HardwareError) || error.code === 'signed-out') throw error
      return { chip, reason: 'no_calibration' }
    }
  }))
  const lines = []
  for (const [i, item] of read.filter(item => item?.file).entries()) {
    const text = guarded(JSON.stringify(item.file), secret)
    const path = await write('chip-' + (i + 1) + '-' + item.file.chip.replace(/[^A-Za-z0-9_-]+/g, '-').slice(0, 80) + '.json', text)
    lines.push(JSON.stringify({ ...item.summary, file: path }))
  }
  const script = lines.length ? await write('rank_chips.py', ranker) : ''
  const old = read.filter(item => item?.summary?.calibration_age_days > oldCalibration)
  const aged = old.length ? ['Old calibration, so its estimate says little about the chip today: '
    + old.map(({ summary }) => summary.chip + ' (' + summary.calibration_age_days + ' days)').join(', ') + '. Prefer a chip calibrated in the last ' + oldCalibration + ' days.'] : []
  const missed = [...left, ...read.filter(item => item?.reason)].map(item => 'Not read: ' + explain(item))
  return [lines.length ? 'Calibration saved on this machine, with ' + script + ' beside it. To rank the chips for a circuit, add that folder to sys.path in the script '
    + 'that builds the circuit and call rank_chips(qc, [the files]), as the real-chips skill shows.\n' + lines.join('\n')
    : 'No calibration was saved.', ...aged, ...missed].join('\n')
}

function guarded(text, secret) {
  if (text.includes(secret)) throw new HardwareError('unavailable')
  return text
}

const said = {
  'signed-out': 'QuPai authorization expired or was revoked.',
  unreachable: 'QuPai could not be reached. Check the connection.',
  unavailable: 'QuPai’s device service is not available now.',
  busy: 'QuPai rate limit reached. Try again in a moment.',
  denied: 'This QuPai account may not read the vendors’ chips.', disabled: 'This QuPai account may not read the vendors’ chips.',
}
export const chipProblem = error => error instanceof HardwareError ? error.detail ?? said[error.code] ?? 'QuPai could not read the chips.' : 'The chips could not be read.'
