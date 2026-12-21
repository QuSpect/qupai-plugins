const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const natural = n => Number.isSafeInteger(n) && n >= 0
const cleanLabel = v => typeof v === 'string' && v.trim() && v.length <= 240 &&
  !/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(v) ? v.trim() : undefined

// An emulated run names its chip, the calibration's day and what the caller changed of the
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
  return { name, day, scale, overrides, fidelity, changed }
}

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
  const meta = v.sampling_metadata
  const params = record(meta?.parameters) ? Object.entries(meta.parameters) : []
  const parameters = params.length <= 1024 && params.every(([key,n]) => cleanLabel(key) && Number.isFinite(n)) ? params : []
  const chip = mode === 'emulated' ? chipData(v) : undefined
  const rows = entries.sort(([a,n],[b,m]) => m - n || a.localeCompare(b))
  return {
    kind: 'counts', rows, shots: v.shots, total, partial: v.truncated === true,
    qubits: natural(v.num_qubits) ? v.num_qubits : undefined,
    seed: natural(v.seed) ? v.seed : undefined,
    label: cleanLabel(meta?.label), circuit: cleanLabel(meta?.circuit_name), parameters,
    noisy: mode !== 'ideal', method: cleanLabel(v.noise_method),
    ...(chip ? { chip } : {}),
  }
}
