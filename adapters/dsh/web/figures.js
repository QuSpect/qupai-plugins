import { circuitFiles } from '../../../shared/figure-data.js'
import { sampleData } from '../../../shared/sampling.js'

const kindForTool = new Map([
  ['mcp__quspect__render_circuit_svg', 'circuit'],
  ['mcp__quspect__run_sampling', 'ideal'],
  ['mcp__quspect__run_noisy_sampling', 'noisy'],
])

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
