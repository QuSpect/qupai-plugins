import { circuitFiles } from '../figure-data.js'

const kindForTool = new Map([
  ['mcp__quspect__render_circuit_svg', 'circuit'],
  ['mcp__quspect__run_sampling', 'ideal'],
  ['mcp__quspect__run_noisy_sampling', 'noisy'],
])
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

function asFigure(mode, data) {
  if (!mode || data.message?.isError !== false) return null
  if (mode === 'circuit') {
    const meta = data.meta?.quspect
    if (meta?.version !== 1 || meta.kind !== 'circuit') return null
    const files = circuitFiles(meta.files)
    return files ? { kind: mode, files } : null
  }
  const part = data.message.content?.[0]
  return part?.type === 'text' ? sampleData(part.text, mode) : null
}

// A single chat node begins at the first successful QuSpect result of each
// turn. Keep it outside the work disclosure, ahead of the final reply. Using
// the recorded result's sequence keeps the same order on stream and replay.
export const figureEvents = {
  kind: 'quspect-figures',
  target: 'chat',
  match(event) {
    if (event.type === 'turn/start') return { id: String(event.data.turn), role: 'start' }
    if ((event.type === 'tool/call' && kindForTool.has(event.data.name)) ||
        (event.type === 'tool/result' && event.data.message?.source?.callId != null)) {
      return { id: String(event.data.turn), role: 'update' }
    }
    return null
  },
  start: (_, { event }) => ({ turn: event.data.turn, calls: new Map(), figures: [] }),
  update({ state }, { event }) {
    const data = event.data
    if (data.turn !== state.turn) return state
    if (event.type === 'tool/call') {
      const calls = new Map(state.calls)
      calls.set(String(data.callId), { mode: kindForTool.get(data.name), seq: event.seq })
      return { ...state, calls }
    }
    const id = String(data.message?.source?.callId)
    const call = state.calls.get(id)
    if (!call || state.figures.some(f => f.id === id)) return state
    const figure = asFigure(call.mode, data)
    if (!figure) return state
    const figures = [...state.figures, { ...figure, id, seq: call.seq }].sort((a,b) => a.seq - b.seq)
    return { ...state, figures, anchorSeq: state.anchorSeq ?? event.seq }
  },
  buildViewNode({ key, id, start, state }) {
    if (!state?.figures.length || !start) return null
    return {
      key, id, target: 'chat', kind: 'quspect-figures',
      anchorSeq: state.anchorSeq, location: start.location,
      groupTree: 'turn', visibility: 'visible', data: state.figures,
    }
  },
}
