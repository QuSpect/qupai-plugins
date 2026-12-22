import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import manifest from '../package.json' with { type: 'json' }
import { currentMember, origin, QuPilotError, SignInError } from './account.js'
import { circuitFiles } from './figure-data.js'
import { natural } from './sampling.js'

// All three adapters use the same reviewed listing. Discovery cannot expose a
// hardware tool, recorded counts or a path on the remote QuPai file system.
const endpoint = origin + '/mcp/quspect'
export const circuitNames = Object.freeze({
  'circuit.svg': 'svg', 'source.py': 'source', 'circuit.qasm': 'qasm', 'circuit.qsal.json': 'qsal',
})

// Validate before any adapter writes files. The server cannot select a
// local path or supply executable markup for a standalone SVG.
export function displayedCircuit(result) {
  const items = result._meta?.['qupai/display-files']?.files
  if (!Array.isArray(items)) return
  const values = {}
  for (const [name, field] of Object.entries(circuitNames)) {
    values[field] = items.find(item => item?.path === name)?.text
  }
  return circuitFiles(values)
}

export const allowed = [
  'render_circuit_svg', 'draw_text_circuit', 'run_sampling', 'run_noisy_sampling',
  'export_qasm', 'export_qsal', 'import_qasm', 'inspect_circuit', 'optimize_circuit',
  'get_statevector', 'get_density_matrix', 'compare_distributions', 'check_distribution',
  'fermion_to_qubit', 'transpile_circuit', 'compile_hamiltonian_evolution',
  'vqe_optimize', 'expectation_gradient', 'solve_qubo', 'solve_ising', 'build_qft',
  'generate_random_circuit', 'list_device_emulators', 'emulate_on_device',
]

// The hosted Runtime can resolve its own files and record precomputed results.
// QuPilot supplies inputs for real calculations only.
const omit = {
  run_sampling: ['counts', 'result_file'], expectation_gradient: ['value'],
  solve_qubo: ['model_file'], solve_ising: ['model_file'],
}

const descriptions = {
  render_circuit_svg: 'Render the supplied QuSpect circuit as SVG, with its source and available QASM and QSAL exports. This only renders the definition, not a separate simulation’s parameter bindings.',
  run_sampling: 'Simulate a measured circuit (code or qasm) on QuSpect, up to 20 qubits. Use qc.measure_all(). Default 1024 shots. Supply seed for reproducible sampling. Classical bit 0 comes first. A single measurement basis cannot establish entanglement.',
  expectation_gradient: 'Compute an expectation and exact gradient for a parameterized ansatz and Hamiltonian. Load the variational skill for the format.',
  solve_qubo: 'Minimize x^T Q x by simulated annealing using the full square matrix. Each pair i < j has coefficient Q[i][j] + Q[j][i]. Recompute best_objective_value, not the internal best_energy. For tiny cases verify all bit strings with this same formula.',
  solve_ising: 'Minimize a logical Ising model by simulated annealing. Provide fields and couplings. Verify feasible candidates against the original objective.',
}

// What this machine cannot do for itself. Every other tool has an equal in the open SDK, so a client that can
// run code leaves it alone, and QuPai's machines stay free for the people who need them.
const onlyHosted = new Set(['list_device_emulators', 'emulate_on_device'])
const fallback = 'For when QuSpect cannot run on this machine or the user asks for QuPai. '

function description(tool) {
  const text = Object.hasOwn(descriptions, tool.name) ? descriptions[tool.name]
    : (tool.description || tool.name).replace(/\s+/g, ' ').trim()
  return onlyHosted.has(tool.name) ? text : fallback + text
}

function reviewedTool(tool, call) {
  const name = tool.name
  const inputSchema = structuredClone(tool.inputSchema)
  if (!inputSchema.properties) inputSchema.properties = {}
  for (const field of omit[name] ?? []) delete inputSchema.properties[field]
  if (inputSchema.required) inputSchema.required = inputSchema.required.filter(key => Object.hasOwn(inputSchema.properties, key))
  inputSchema.additionalProperties = false
  return {
    name, description: description(tool), inputSchema,
    async invoke(args, signal) {
      if (!args || typeof args !== 'object' || Array.isArray(args)
        || Object.keys(args).some(k => !Object.hasOwn(inputSchema.properties, k))) {
        throw new QuPilotError('Unknown argument for ' + name)
      }
      return call({ name, arguments: args }, signal)
    },
  }
}

// What a chip gets wrong shows only beside the same circuit without noise. QuPai samples that too, a fraction of a second
// for a circuit the emulator takes, and it goes into the emulator's own answer as `ideal`, for the model, the card and the
// page alike. A noise study repeats one circuit, so the last ones are kept. Without it the emulation is given as it came.
function besideIdeal(emulator, sampler) {
  const fields = ['code', 'qasm', 'parameters', 'shots', 'seed'].filter(name => Object.hasOwn(sampler.inputSchema.properties, name))
  const kept = new Map()
  const read = result => {
    if (result.isError) return
    try { return JSON.parse(result.content.find(block => block.type === 'text').text) } catch { /* not a result */ }
  }
  return { ...emulator, async invoke(args, signal) {
    const result = await emulator.invoke(args, signal)
    const run = read(result)
    if (run?.emulated !== true || run.truncated !== false || !natural(run.shots) || run.ideal !== undefined) return result
    const same = Object.fromEntries(Object.entries({ ...args, shots: run.shots, seed: run.seed }).filter(([name, value]) => value != null && fields.includes(name)))
    const key = JSON.stringify(same)
    if (!kept.has(key)) {
      try {
        const { counts, shots, truncated } = read(await sampler.invoke(same, signal)) ?? {}
        if (kept.size === 8) kept.delete(kept.keys().next().value)
        kept.set(key, truncated === false && counts && Object.keys(counts).length <= 64 ? { counts, shots } : undefined)
      } catch { signal?.throwIfAborted() }
    }
    const ideal = kept.get(key)
    return ideal ? { ...result, content: [{ type: 'text', text: JSON.stringify({ ...run, ideal }) }] } : result
  } }
}

function refusal(status, loginHint) {
  if (status === 401) return 'QuPai authorization expired or was revoked. ' + loginHint
  if (status === 403) return 'Access denied by QuPai. Check app access and account permissions.'
  if (status === 402) return 'QuPai requires credit for this operation.'
  if (status === 429) return 'QuPai rate limit reached. Try again later.'
  return status ? 'QuPai returned HTTP ' + status + '.' : 'QuPai MCP unavailable. Check your connection.'
}

// The SDK owns transport sessions, negotiation, SSE parsing and pagination.
// A credential may only travel to the selected HTTPS listing, including on
// reconnects. A failed tool call is never replayed here.
export async function connect({ credentials, secret, signal, invalidate, clientName, loginHint }) {
  const client = new Client({ name: clientName, version: manifest.version })
  let rejected
  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    async fetch(url, init) {
      if (String(url) !== endpoint) throw new Error('Unexpected MCP destination.')
      const headers = new Headers(init.headers)
      headers.set('Authorization', 'Bearer ' + secret)
      const response = await fetch(endpoint, { ...init, headers, redirect: 'error',
        signal: init.method === 'DELETE' ? AbortSignal.timeout(3000)
          : AbortSignal.any([signal, init.signal].filter(Boolean)) })
      if (init.method === 'POST') rejected = response.ok ? undefined : response.status
      return response
    },
  })
  const close = async () => {
    if (transport.sessionId) await transport.terminateSession().catch(() => {})
    await client.close().catch(() => {})
  }
  async function call(params, abort) {
    if (signal.aborted || (await currentMember(credentials))?.secret !== secret) {
      throw new SignInError('Authorization changed. Check your QuPilot sign-in.')
    }
    try {
      const result = await client.callTool(params, { signal: AbortSignal.any([abort, signal]), timeout: 90000 })
      if (JSON.stringify(result).includes(secret)) throw new Error()
      return result
    } catch {
      abort.throwIfAborted()
      if (!signal.aborted) invalidate()
      throw new SignInError(refusal(rejected, loginHint) + ' The previous call may have run. Check before repeating.')
    }
  }
  try {
    await client.connect(transport, { timeout: 10000, signal })
    const { tools } = await client.listTools({}, { timeout: 10000, signal })
    const catalog = new Map()
    for (const tool of tools) {
      if (!allowed.includes(tool.name)) continue
      if (catalog.has(tool.name) || JSON.stringify(tool).includes(secret)) throw new Error()
      catalog.set(tool.name, reviewedTool(tool, call))
    }
    if (!catalog.size) throw new Error()
    const emulator = catalog.get('emulate_on_device'), sampler = catalog.get('run_sampling')
    if (emulator && sampler) catalog.set(emulator.name, besideIdeal(emulator, sampler))
    signal.throwIfAborted()
    signal.addEventListener('abort', () => { void close() }, { once: true })
    // A cached catalog is not evidence that a grant or session still works.
    async function check() {
      try {
        const response = await client.listTools({}, { timeout: 10000, signal })
        const names = new Set(response.tools.map(tool => tool.name))
        return [...catalog.keys()].every(name => names.has(name))
          && !response.tools.some(tool => allowed.includes(tool.name) && !catalog.has(tool.name))
      } catch {
        if (rejected === 404) return false
        if (!signal.aborted) invalidate()
        throw new SignInError(refusal(rejected, loginHint))
      }
    }
    return { catalog, check, close }
  } catch {
    await close()
    throw new SignInError(refusal(rejected, loginHint))
  }
}

// For tiny examples attach a separate, bounded arithmetic check. A model can
// mistake the solver's internal energy for the original objective or drop the
// lower triangle of a symmetric matrix. Keep the service result unchanged.
export function checkQubo(matrix, text, host = 'QuPilot') {
  if (!Array.isArray(matrix) || !matrix.length || matrix.length > 4 ||
    !matrix.every(row => Array.isArray(row) && row.length === matrix.length && row.every(Number.isFinite))) return text
  const rows = []
  for (let i = 0; i < 2 ** matrix.length; i++) {
    const bits = i.toString(2).padStart(matrix.length, '0')
    let value = 0
    for (const [j, row] of matrix.entries()) {
      if (bits[j] === '1') for (const [k, weight] of row.entries()) if (bits[k] === '1') value += weight
    }
    if (!Number.isFinite(value)) return text
    rows.push(bits + ' = ' + value)
  }
  return text + '\n\n' + host + ' local enumeration of x^T Q x (bits in variable order, both triangles). '
    + 'Use these objective values for the cross-check:\n' + rows.join('\n')
}
