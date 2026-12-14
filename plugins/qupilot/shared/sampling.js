const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const natural = n => Number.isSafeInteger(n) && n >= 0
const cleanLabel = v => typeof v === 'string' && v.trim() && v.length <= 240 &&
  !/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(v) ? v.trim() : undefined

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
  const rows = entries.sort(([a,n],[b,m]) => m - n || a.localeCompare(b))
  return {
    kind: 'counts', rows, shots: v.shots, total, partial: v.truncated === true,
    qubits: natural(v.num_qubits) ? v.num_qubits : undefined,
    seed: natural(v.seed) ? v.seed : undefined,
    label: cleanLabel(meta?.label), circuit: cleanLabel(meta?.circuit_name), parameters,
    noisy: mode === 'noisy', method: cleanLabel(v.noise_method),
  }
}
