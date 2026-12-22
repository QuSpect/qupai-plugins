import { cleanLabel, natural, record } from './sampling.js'

// Names as the vendors write them. A chip is always named <vendor>/<device>, as the device emulator names it.
export const vendorNames = Object.freeze({
  logicqubit: { en: 'LogicalQubit', zh: '逻辑比特' },
  baqis: { en: 'BAQIS Quafu-SQC', zh: '北京量子院 夸父' },
  originq: { en: 'Origin Quantum', zh: '本源量子' },
  tianyan: { en: 'Tianyan', zh: '天衍' },
})

const count = n => natural(n) ? n : null
const day = v => typeof v === 'string' ? /^\d{4}-\d{2}-\d{2}/.exec(v)?.[0] ?? null : null

// How old a calibration was when it was read. A chip drifts, so after a week its figures say little about it today.
export function calibrationAge(calibrated, read) {
  const [from, to] = [day(calibrated), day(read)].map(v => Date.parse(v ?? ''))
  return Number.isFinite(from) && Number.isFinite(to) ? Math.max(0, Math.round((to - from) / 86400000)) : null
}
export const oldCalibration = 7

function chipRow(v) {
  const chip = cleanLabel(v?.chip)
  const cut = chip ? chip.indexOf('/') : -1
  if (cut < 1 || cut === chip.length - 1) return null
  const provider = chip.slice(0, cut)
  return {
    chip, target: chip.slice(cut + 1),
    vendor: Object.hasOwn(vendorNames, provider) ? vendorNames[provider] : { en: provider, zh: provider },
    online: typeof v.online === 'boolean' ? v.online : null,
    qubits: count(v.qubits), connected: count(v.largest_connected),
    queue: count(v.queue), wait: count(v.idle_eta_seconds), day: day(v.calibrated_at),
    age: calibrationAge(v.calibrated_at, v.read_at), old: calibrationAge(v.calibrated_at, v.read_at) > oldCalibration,
    read: typeof v.read_at === 'string' && Number.isFinite(Date.parse(v.read_at)) ? v.read_at : null,
  }
}

function parsed(text, limit) {
  if (typeof text !== 'string' || text.length > limit) return null
  try { const v = JSON.parse(text); return record(v) ? v : null } catch { return null }
}
const unique = rows => rows.every(Boolean) && new Set(rows.map(row => row.chip)).size === rows.length

// The vendors' machines as QuPai last read them.
export function liveData(text) {
  const v = parsed(text, 262144)
  if (!Array.isArray(v?.chips) || !v.chips.length || v.chips.length > 256) return null
  const rows = v.chips.map(chipRow)
  return unique(rows) ? { kind: 'chips', ranked: false, rows } : null
}

// What rank_chips (the real-chips skill) wrote after it compiled one circuit for each chip on this machine.
export function rankingData(text) {
  const v = parsed(text, 262144)
  if (!Array.isArray(v?.ranking) || !v.ranking.length || v.ranking.length > 64) return null
  const rows = v.ranking.map(item => {
    const row = chipRow(item)
    const placed = item?.physical_qubits
    if (!row || !(Number.isFinite(item.estimated_fidelity) && item.estimated_fidelity >= 0 && item.estimated_fidelity <= 1)
      || !natural(item.two_qubit_gates) || !Array.isArray(placed) || placed.length > 256 || !placed.every(cleanLabel)) return null
    return { ...row, fidelity: item.estimated_fidelity, gates: item.two_qubit_gates, placed, assumed: count(item.assumed) ?? 0 }
  })
  if (!unique(rows)) return null
  const left = Array.isArray(v.unplaced) ? v.unplaced.slice(0, 64).map(item => ({ chip: cleanLabel(item?.chip), reason: cleanLabel(item?.reason) }))
    .filter(item => item.chip && item.reason) : []
  return { kind: 'chips', ranked: true, rows, left, circuit: cleanLabel(v.circuit), qubits: count(v.num_qubits), version: cleanLabel(v.quspect) }
}
