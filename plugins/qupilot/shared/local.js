import { circuitFiles } from './figure-data.js'
import { sampleData } from './sampling.js'

// show_result draws what a script on this machine saved. It needs no sign-in, calls no service and computes
// nothing: it reads the named files, checks them as strictly as a hosted result, and hands them to the client.
const kinds = {
  circuit: { suffix: '.svg', limit: 2_097_152 },
  counts: { suffix: '.json', limit: 1_048_576 },
  source: { suffix: '.py', limit: 262_144 },
}

export const showResult = {
  name: 'show_result',
  description: 'Draw the result of a QuSpect script that ran on this machine: its circuit diagram, its measurement counts or both. '
    + 'Call it once after the script has run. It only reads the saved files. It needs no sign-in, sends nothing to QuPai and runs no simulation. '
    + 'circuit is an SVG saved with draw_svg_circuit(qc).to_file(...). counts is a JSON object with counts and shots, and optionally '
    + 'seed, num_qubits, circuit (its name), label, parameters, noise (a short name of the noise model) and quspect (the SDK version). '
    + 'Over 4096 different outcomes, save the most frequent 4096 and add "truncated": true. source is the script. '
    + 'For simulations only: report a run on a real chip in text.',
  inputSchema: {
    type: 'object', additionalProperties: false,
    properties: {
      circuit: { type: 'string', description: 'Path of the circuit diagram, an .svg file.' },
      counts: { type: 'string', description: 'Path of the measurement counts, a .json file.' },
      source: { type: 'string', description: 'Path of the .py script, shown beside its diagram.' },
    },
  },
}

export async function localResult(args, read) {
  const given = args && typeof args === 'object' && !Array.isArray(args) ? args : {}
  if (Object.keys(given).some(key => !Object.hasOwn(kinds, key))) throw new Error('Unknown argument for show_result.')
  if (given.circuit === undefined && given.counts === undefined) throw new Error('Name a circuit file, a counts file or both.')
  const texts = {}
  for (const [key, { suffix, limit }] of Object.entries(kinds)) {
    const path = given[key]
    if (path === undefined) continue
    if (typeof path !== 'string' || !path.toLowerCase().endsWith(suffix)) throw new Error(key + ' must be the path of a ' + suffix + ' file.')
    texts[key] = await read(path, limit)
  }
  const result = {}
  if (texts.circuit !== undefined) {
    result.files = circuitFiles({ svg: texts.circuit, source: texts.source })
    if (!result.files) throw new Error('The circuit file is not a QuSpect diagram. Save it with draw_svg_circuit(qc).to_file(...).')
  }
  if (texts.counts !== undefined) {
    result.sample = sampleData(texts.counts, 'local')
    if (!result.sample) {
      throw new Error('The counts file cannot be drawn. It needs the counts and shots of one simulation, with bit strings of one length '
        + 'and counts that add up to shots. Over 4096 different outcomes, save the most frequent 4096 and add "truncated": true.')
    }
    result.counts = texts.counts
  }
  return result
}

// What the model reads back: enough to see that the right files were drawn, never the files themselves.
export function localSummary({ files, sample }) {
  const lines = []
  if (files) lines.push('Circuit diagram' + (files.source ? ' with its source' : ''))
  if (sample) {
    const top = sample.rows.slice(0, 4).map(([state, n]) => state + ' ' + n).join(', ')
    lines.push('Measurement counts of ' + sample.shots + ' shots: ' + top + (sample.rows.length > 4 ? ' and ' + (sample.rows.length - 4) + ' more' : ''))
  }
  return lines.join('\n')
}
