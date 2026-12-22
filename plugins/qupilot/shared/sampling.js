import { versusData } from './versus.js'

export const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
export const natural = n => Number.isSafeInteger(n) && n >= 0
export const cleanLabel = v => typeof v === 'string' && v.trim() && v.length <= 240 &&
  !/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(v) ? v.trim() : undefined

// An emulated run names its chip, whether that is a made-up example, the calibration's day and what the caller changed of the
// chip's noise, so a what-if or a scaled run is never shown as the chip as it was calibrated.
function chipData(v) {
  const name = cleanLabel(v.device?.name)
  if (v.emulated !== true || !name) return
  const day = /^\d{4}-\d{2}-\d{2}/.exec(v.device.calibrated_at)?.[0]
  const given = record(v.calibration_overrides) ? Object.entries(v.calibration_overrides) : []
  const overrides = given.length <= 8 && given.every(([key, n]) => /^[a-z0-9_]{1,32}$/.test(key) && Number.isFinite(n)) ? given : []
  const scale = Number.isFinite(v.noise_scale) && v.noise_scale >= 0 ? v.noise_scale : 1
  const fidelity = Number.isFinite(v.estimated_fidelity) && v.estimated_fidelity >= 0 && v.estimated_fidelity <= 1
    ? v.estimated_fidelity : undefined
  // A result that says it was changed, in a form this cannot read, is still not the chip as calibrated.
  const changed = v.as_calibrated === false || scale !== 1 || overrides.length > 0
  return { name, example: v.device.example === true, day, scale, overrides, fidelity, changed }
}

// A file from a script on this machine carries its labels at the top level. It names no chip: a result
// that does is not a local simulation, and must not be drawn as one.
const chipFields = ['chip', 'device', 'backend', 'emulated', 'hardware']

// Read the first JSON block, never model-authored Markdown, the parity note,
// or an arbitrary tool's payload. Incomplete histograms keep the real denominator.
export function sampleData(text, mode) {
  if (typeof text !== 'string' || text.length > 1_048_576) return null
  let v
  try { v = JSON.parse(text) } catch { return null }
  if (!record(v?.counts) || !natural(v.shots) || !v.shots) return null
  const entries = Object.entries(v.counts)
  if (!entries.length || entries.length > 4096) return null
  const bits = v.num_clbits ?? entries[0][0].length
  if (!natural(bits) || bits < 1 || bits > 128) return null
  let total = 0
  for (const [state, count] of entries) {
    if (state.length !== bits || !/^[01]+$/.test(state) || !natural(count)) return null
    total += count
    if (total > v.shots) return null
  }
  if (!total || (total < v.shots && v.truncated !== true)) return null
  const local = mode === 'local'
  if (local && chipFields.some(key => v[key] != null)) return null
  const meta = local ? { label: v.label, circuit_name: v.circuit, parameters: v.parameters } : v.sampling_metadata
  const params = record(meta?.parameters) ? Object.entries(meta.parameters) : []
  const parameters = params.length <= 1024 && params.every(([key,n]) => cleanLabel(key) && Number.isFinite(n)) ? params : []
  const chip = mode === 'emulated' ? chipData(v) : undefined
  const rows = entries.sort(([a,n],[b,m]) => m - n || a.localeCompare(b))
  const versus = chip && v.truncated !== true ? versusData(rows, v.shots, bits, v.ideal) : undefined
  return {
    kind: 'counts', rows, shots: v.shots, total, partial: v.truncated === true,
    qubits: natural(v.num_qubits) ? v.num_qubits : undefined,
    seed: natural(v.seed) ? v.seed : undefined,
    label: cleanLabel(meta?.label), circuit: cleanLabel(meta?.circuit_name), parameters,
    noisy: local ? v.noise != null && v.noise !== false : mode !== 'ideal', method: cleanLabel(local ? v.noise : v.noise_method),
    ...(chip ? { chip } : {}),
    ...(versus ? { versus } : {}),
    ...(local ? { local: { version: cleanLabel(v.quspect) } } : {}),
  }
}
