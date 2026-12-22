import { circuitFiles } from '../../../shared/figure-data.js'
import { sampleData } from '../../../shared/sampling.js'
import { liveData, rankingData } from '../../../shared/chip-data.js'
import { circuitCode } from '../../../shared/qasm.js'

const kindForTool = new Map([
  ['mcp__quspect__render_circuit_svg', 'circuit'],
  ['mcp__quspect__run_sampling', 'ideal'],
  ['mcp__quspect__run_noisy_sampling', 'noisy'],
  ['mcp__quspect__emulate_on_device', 'emulated'],
  ['mcp__quspect__show_result', 'local'],
  ['mcp__quspect__live_chips', 'chips'],
])

// What a run on a real processor would repeat: the circuit as code, with its shots, seed and bound parameters.
// An ideal sampling of code is such a source, and so is an emulated chip's: QuPai repeats it without noise. Anything
// else, or a call too large to carry, has no button.
export function sourceRun(mode, raw) {
  if (mode !== 'ideal' && mode !== 'emulated') return
  let args = raw
  if (typeof raw === 'string') {
    if (raw.length > 98304) return
    try { args = JSON.parse(raw) } catch { return }
  }
  if (!args || typeof args !== 'object' || typeof args.code !== 'string' || !args.code.trim() || args.code.length > 65536 || args.qasm != null) return
  const run = { code: args.code }
  if (args.shots != null) { if (!Number.isSafeInteger(args.shots) || args.shots < 1) return; run.shots = args.shots }
  if (args.seed != null) { if (!Number.isSafeInteger(args.seed) || args.seed < 0) return; run.seed = args.seed }
  if (args.parameters != null) {
    const items = typeof args.parameters === 'object' && !Array.isArray(args.parameters) ? Object.entries(args.parameters) : null
    if (!items || items.length > 1024 || !items.every(([, value]) => Number.isFinite(value))) return
    if (items.length) run.parameters = args.parameters
  }
  return run
}

// The same for a run on this machine, from the circuit its script saved beside the counts. The counts go with it, so
// that QuPai's repeat is known to be the circuit on the card before anything is compiled for a processor. Over six
// qubits QuPai repeats nothing and records these counts, as it does for a run in its own sandbox.
export function localRun(text, sample) {
  if (!sample || sample.noisy || sample.partial) return
  let saved
  try { saved = JSON.parse(text) } catch { return }
  const code = circuitCode(saved.qasm)
  if (!code) return
  if (sample.rows[0][0].length > repeats) return recorded({ code }, sample)
  if (sample.seed !== undefined) return { code, shots: sample.shots, seed: sample.seed, counts: countsOnCard(sample) }
}
const repeats = 6
const countsOnCard = sample => Object.fromEntries(sample.rows.filter(([, n]) => n))
// QuPai takes a source of at most 64 KiB. One with more outcomes than fit has no button.
function recorded(run, sample) {
  const source = { ...run, shots: sample.shots, counts: countsOnCard(sample) }
  if (JSON.stringify(source).length <= 60000) return source
}
// A hosted result's own source: an ideal sampling of any width, an emulated chip's up to what QuPai repeats.
function hostedRun(mode, run, figure) {
  if (!run || figure.kind !== 'counts' || figure.partial) return
  if (!((figure.qubits ?? figure.rows[0][0].length) > repeats)) return run
  if (mode === 'ideal') return recorded(run, figure)
}

// The figures of one result: one for a hosted tool, and the diagram, the counts and the ranking for a local run.
function asFigures(mode, data) {
  if (!mode || data.message?.isError !== false) return []
  if (mode === 'circuit' || mode === 'local' || mode === 'chips') {
    const meta = data.meta?.quspect
    if (meta?.version !== 1 || meta.kind !== mode) return []
    if (mode === 'chips') return [liveData(meta.chips)].filter(Boolean)
    const files = circuitFiles(meta.files)
    const sample = mode === 'local' ? sampleData(meta.counts, mode) : null
    const run = localRun(meta.counts, sample)
    return [files && { kind: 'circuit', files }, sample && { ...sample, ...(run ? { run } : {}) }, mode === 'local' ? rankingData(meta.ranking) : null].filter(Boolean)
  }
  const part = data.message.content?.[0]
  const sample = part?.type === 'text' ? sampleData(part.text, mode) : null
  return sample ? [sample] : []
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
      const mode = kindForTool.get(data.name)
      calls.set(String(data.callId), { mode, seq: event.seq, run: sourceRun(mode, data.arguments) })
      return { ...state, calls }
    }
    const id = String(data.message?.source?.callId)
    const call = state.calls.get(id)
    if (!call || state.figures.some(f => f.call === id)) return state
    const made = asFigures(call.mode, data)
    if (!made.length) return state
    const figures = [...state.figures, ...made.map((figure, i) => {
      const run = hostedRun(call.mode, call.run, figure)
      return { ...figure, ...(run ? { run } : {}), id: i ? id + ':' + i : id, call: id, seq: call.seq }
    })].sort((a,b) => a.seq - b.seq)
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
