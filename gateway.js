import { circuitFiles, inlineCircuit } from './figure-data.js'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import manifest from './package.json' with { type: 'json' }
import { currentMember, origin, SignInError } from './account.js'

// DSH hides this prompt whenever the loader is unavailable, including in
// a restricted agent. It does not replace the user's persona or model.
const guide = readFileSync(new URL('./prompts/qupilot.md', import.meta.url), 'utf8').trim()
if (!guide) throw new Error('Missing QuPilot guidance.')

// Only reviewed tools from the published QuSpect service enter DSH.
const endpoint = origin + '/mcp/quspect'
const prefix = 'mcp__quspect__'
const allowed = [
  'render_circuit_svg', 'draw_text_circuit', 'run_sampling', 'run_noisy_sampling',
  'export_qasm', 'export_qsal', 'import_qasm', 'inspect_circuit', 'optimize_circuit',
  'get_statevector', 'get_density_matrix', 'compare_distributions', 'check_distribution',
  'fermion_to_qubit', 'transpile_circuit', 'compile_hamiltonian_evolution',
  'vqe_optimize', 'expectation_gradient', 'solve_qubo', 'solve_ising', 'build_qft',
  'generate_random_circuit',
]

// The hosted Runtime can resolve its own files and record precomputed results.
// DSH supplies inputs for real calculations only.
const omit = {
  run_sampling: ['counts', 'result_file'], expectation_gradient: ['value'],
  solve_qubo: ['model_file'], solve_ising: ['model_file'],
}
const descriptions = {
  render_circuit_svg: 'Render QuSpect code and save the SVG, Python source and available QASM/QSAL exports in the session directory. DSH Web displays the diagram and source inline. Do not embed a second image, print paths, draw a text diagram or paste code unless requested.',
  run_sampling: 'Sample a measured QuSpect circuit (code or qasm) on the QuPai simulator, up to six qubits. Use qc.measure_all(). Default 1024 shots. Supply seed for a reproducible sample. Use a brief label in the user’s language without repeating shots or seed. DSH Web charts the returned counts and frequencies. Summarize the result briefly. Give a table only when requested. A single measurement basis cannot distinguish a Bell pair from a matching classical mixture. Only run statistical tests when requested.',
  expectation_gradient: 'Compute an expectation and exact gradient for a parameterized ansatz and Hamiltonian. Load the variational skill for the format.',
  solve_qubo: 'Minimize x^T Q x by simulated annealing using the full square matrix. Each pair i < j has coefficient Q[i][j] + Q[j][i]. Recompute best_objective_value, not the internal best_energy. For tiny cases verify all bit strings with this same formula.',
  solve_ising: 'Minimize a logical Ising model by simulated annealing. Provide fields and couplings. Verify feasible candidates against the original objective.',
}

function description(tool) {
  if (Object.hasOwn(descriptions, tool.name)) return descriptions[tool.name]
  return (tool.description || tool.name).replace(/\s+/g, ' ').trim()
}

// The optional PNG is a workspace export. The client displays the original SVG.
async function preview(svg) {
  if (!inlineCircuit(svg)) return
  try {
    const { Resvg } = await import('@resvg/resvg-js')
    const image = new Resvg(svg, { fitTo: { mode: 'zoom', value: 2 }, font: { defaultFontFamily: 'Arial' } })
    if (image.width <= 4096 && image.height <= 4096 && image.width * image.height <= 3000000) {
      return image.render().asPng()
    }
  } catch { /* SVG remains usable without a native renderer. */ }
}

// The full SVG and source are presentation metadata, never model input.
const circuitOutput = {
  schema: {
    type: 'object', additionalProperties: false, required: ['summary'],
    properties: { summary: { type: 'string' }, svg: { type: 'string' }, source: { type: 'string' },
      qasm: { type: 'string' }, qsal: { type: 'string' } },
  },
  render: (_, value) => [{ type: 'text', text: value.summary }],
  presentationMeta: (_, value) => {
    const files = circuitFiles(value)
    return files ? { quspect: { version: 1, kind: 'circuit', files } } : null
  },
}
const circuitKeys = { 'circuit.svg': 'svg', 'source.py': 'source', 'circuit.qasm': 'qasm', 'circuit.qsal.json': 'qsal' }

async function saveCircuit(ctx, exec, result) {
  const outputs = result._meta?.['qupai/display-files']?.files
  if (!Array.isArray(outputs) || !exec.agent || exec.host) throw new Error('Cannot save QuSpect files in this session.')
  const cwd = await ctx.workingDirectory.ensure(exec.agent, exec.signal)
  const policy = ctx.get('sandboxPolicy')?.resolve({ session: exec.agent.session })
  if (ctx.fs.sandboxMode !== undefined && !policy) throw new Error('Missing DSH workspace policy.')
  const folder = 'quspect-' + randomUUID()
  const saved = []
  const values = {}
  for (const [path, key] of Object.entries(circuitKeys)) {
    const file = outputs.find(item => item.path === path)
    if (typeof file?.text !== 'string') continue
    values[key] = file.text
    const relative = folder + '/' + path
    const target = await ctx.fs.resolve(relative, { cwd, signal: exec.signal })
    await ctx.fs.writeText(target, file.text, { kind: 'createIfAbsent' }, exec.signal, policy)
    saved.push(relative)
    if (path === 'circuit.svg') {
      const png = await preview(file.text)
      if (png) {
        const image = folder + '/circuit.png'
        const target = await ctx.fs.resolve(image, { cwd, signal: exec.signal })
        await ctx.fs.writeBytes(target, png, { kind: 'createIfAbsent' }, exec.signal, policy)
        saved.unshift(image)
      }
    }
  }
  if (!saved.includes(folder + '/circuit.svg')) throw new Error('QuSpect returned no circuit diagram.')
  const files = circuitFiles(values)
  const note = files ? 'DSH Web displays a circuit card. Do not embed or present it again.'
    : 'Inline preview unavailable. Offer the saved files.'
  return { summary: note + ' Saved files:\n' + saved.join('\n'), ...files }
}

const textOutput = { schema: { type: 'string' }, render: (_, text) => [{ type: 'text', text }] }

// Preserve the raw JSON in its own block. A complete two-bit histogram also
// gives a simple consistency check, independent of the circuit or bit order.
const samplingOutput = {
  ...textOutput,
  render(args, text) {
    const blocks = textOutput.render(args, text)
    let result
    try { result = JSON.parse(text) } catch { return blocks }
    if (!result || result.num_clbits !== 2 || result.truncated !== false) return blocks
    const { counts, shots } = result
    if (!counts || typeof counts !== 'object' || Array.isArray(counts)
      || !Number.isSafeInteger(shots) || shots < 1) return blocks
    let equal = 0
    let different = 0
    for (const [key, n] of Object.entries(counts)) {
      if (!/^[01]{2}$/.test(key) || !Number.isSafeInteger(n) || n < 0) return blocks
      if (key[0] === key[1]) equal += n
      else different += n
    }
    if (equal + different !== shots) return blocks
    const summary = equal === shots ? '全部同值' : different === shots ? '全部异值' : '有同值也有异值'
    blocks.push({ type: 'text', text: 'DSH 根据本次计数核对两个经典位：同值（00、11）'
      + equal + ' 次，异值（01、10）' + different + ' 次，共 ' + shots + ' 次，' + summary
      + '。按这个统计解释本次测量，区分两位是否相同和两次实验的计数是否接近。单一基下的计数不足以证明纠缠。' })
    return blocks
  },
}

// For tiny examples attach a separate, bounded arithmetic check. A model can
// mistake the solver's internal energy for the original objective or drop the
// lower triangle of a symmetric matrix. Keep the service result unchanged.
function checkQubo(matrix, text) {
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
  return text + '\n\nDSH local enumeration of x^T Q x (bits in variable order, both triangles). '
    + 'Use these objective values for the cross-check:\n' + rows.join('\n')
}

function definition(ctx, tool, call) {
  const rawName = tool.name
  const name = prefix + rawName
  const schema = structuredClone(tool.inputSchema)
  for (const field of omit[rawName] ?? []) delete schema.properties[field]
  schema.additionalProperties = false
  return {
    name, description: description(tool), parameters: schema,
    output: rawName === 'render_circuit_svg' ? circuitOutput
      : ['run_sampling', 'run_noisy_sampling'].includes(rawName) ? samplingOutput : textOutput,
    async execute(args, exec) {
      if (Object.keys(args).some(k => !Object.hasOwn(schema.properties ?? {}, k))) {
        throw new Error('Unknown argument for ' + name)
      }
      const result = await call({ name: rawName, arguments: args }, exec.signal)
      const text = result.content.filter(block => block.type === 'text').map(block => block.text).join('\n')
      if (result.isError) throw new Error(text || 'QuPai MCP tool failed.')
      if (rawName === 'render_circuit_svg') return saveCircuit(ctx, exec, result)
      const output = text || JSON.stringify(result.structuredContent)
      if (!output) throw new Error('No readable MCP result.')
      return rawName === 'solve_qubo' ? checkQubo(args.matrix, output) : output
    },
  }
}

function refusal(status) {
  if (status === 401) return 'QuPai authorization expired or was revoked. Run /qupilot login.'
  if (status === 403) return 'Access denied by QuPai. Check app access and account permissions.'
  if (status === 402) return 'QuPai requires credit for this operation.'
  if (status === 429) return 'QuPai rate limit reached. Try again later.'
  return status ? 'QuPai returned HTTP ' + status + '.' : 'QuPai MCP unavailable. Check /qupilot status.'
}

// The SDK owns transport sessions, negotiation, SSE parsing and pagination.
// A credential may only travel to the selected HTTPS listing, including on
// reconnects. A failed tool call is never replayed here.
async function connect(ctx, secret, signal, invalidate) {
  const client = new Client({ name: 'QuPilot-DSH', version: manifest.version })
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
    if (signal.aborted || (await currentMember(ctx.credentials))?.secret !== secret) {
      throw new SignInError('Authorization changed. Run /qupilot status.')
    }
    try {
      const result = await client.callTool(params, { signal: AbortSignal.any([abort, signal]), timeout: 90000 })
      if (JSON.stringify(result).includes(secret)) throw new Error()
      return result
    } catch {
      abort.throwIfAborted()
      if (!signal.aborted) invalidate()
      throw new Error(refusal(rejected) + ' The previous call may have run. Check before repeating.')
    }
  }
  try {
    await client.connect(transport, { timeout: 10000, signal })
    const { tools } = await client.listTools({}, { timeout: 10000, signal })
    const catalog = new Map()
    for (const tool of tools) {
      if (!allowed.includes(tool.name)) continue
      if (catalog.has(tool.name) || JSON.stringify(tool).includes(secret)) throw new Error()
      catalog.set(tool.name, definition(ctx, tool, call))
    }
    if (!catalog.size) throw new Error()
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
        throw new SignInError(refusal(rejected))
      }
    }
    return { catalog, check }
  } catch {
    await close()
    throw new SignInError(refusal(rejected))
  }
}

export class Gateway {
  constructor(ctx) {
    this.ctx = ctx
    this.scoped = new Map()
    // Keep unrelated conversations small. Only the invoking agent gains
    // the selected tools. Loading them never opens a browser or grants access.
    ctx.tools.register({
      name: prefix + 'load_tools',
      guidance: {
        section: 'mcp:quspect:qupilot', order: 'MCP_SERVERS', text: guide,
        retirement: 'The earlier QuPilot instructions for QuSpect are no longer active.',
      },
      description: 'Load QuSpect quantum simulation tools for this conversation. Before coding a circuit read the quspect-api skill. '
        + 'Request only the short names needed, then call each with prefix ' + prefix + '. '
        + 'Loading tools never runs them. Load a missing tool here if it is absent after resuming.',
      parameters: {
        type: 'object', required: ['tools'], additionalProperties: false,
        properties: { tools: { type: 'array', minItems: 1, items: { type: 'string', enum: allowed } } },
      },
      output: textOutput,
      execute: ({ tools }, { agent }) => this.load(tools, agent),
    })
    // Native DSH request headers retain tool names across a restart. Restore
    // those names from the live grant and listing, never the saved schemas or
    // arguments. An offline service must not block opening the conversation.
    ctx.on('agent/created', async ({ agent, source, signal }) => {
      if (source !== 'resume' && source !== 'compact') return
      const previous = agent.session.requestHeader()?.tools
      if (signal?.aborted || !Array.isArray(previous)) return
      const declared = new Set(previous.map(tool => tool?.name))
      const names = allowed.filter(name => declared.has(prefix + name))
      if (!names.length) return
      let timer
      try {
        // Bound startup latency. Discovery can finish independently and serve
        // an explicit loader call without retrying a computation.
        const fallback = new Promise(resolve => { timer = setTimeout(resolve, 2500) })
        const catalog = await Promise.race([this.discover(), fallback])
        if (signal?.aborted || !catalog) return
        const tools = names.filter(name => catalog.has(name)).map(name => catalog.get(name))
        if (tools.length) this.register(agent, tools)
      } catch {
        // The loader remains available for explicit sign-in and retries.
      } finally { clearTimeout(timer) }
    })
    ctx.on('agent/disposed', ({ agent }) => { this.scoped.delete(agent) })
  }

  reset() {
    for (const tools of this.scoped.values()) {
      for (const remove of tools.values()) remove()
    }
    this.scoped.clear()
    this.controller?.abort()
    this.pending = undefined
  }

  async discover(refresh = false) {
    const member = await currentMember(this.ctx.credentials)
    if (!member) {
      if (this.pending) this.reset()
      return
    }
    const pending = this.pending
    if (pending && refresh) {
      const session = await pending
      if (!await session.check() && pending === this.pending) this.reset()
      if (this.pending !== pending) return this.discover()
    }
    if (!this.pending) {
      this.controller = new AbortController()
      const { signal } = this.controller
      const invalidate = () => { if (!signal.aborted) this.reset() }
      this.pending = connect(this.ctx, member.secret, signal, invalidate).catch(error => {
        invalidate()
        throw error
      })
    }
    return (await this.pending).catalog
  }

  async load(names, agent) {
    if (!agent || !names.length || !names.every(name => allowed.includes(name))) {
      throw new Error('Choose QuSpect tools from the listed names.')
    }
    const catalog = await this.discover()
    if (!catalog) throw new SignInError('Click QuPilot to sign in with QuPai or run /qupilot login. Never paste a key.')
    const selected = names.map(name => catalog.get(name))
    if (selected.includes(undefined)) throw new Error('The connected QuSpect service does not offer this operation.')
    this.register(agent, selected)
    return 'Available now: ' + selected.map(tool => tool.name).join(', ')
  }

  register(agent, selected) {
    if (!this.scoped.has(agent)) this.scoped.set(agent, new Map())
    const loaded = this.scoped.get(agent)
    for (const tool of selected) {
      if (!loaded.has(tool.name)) loaded.set(tool.name, agent.ctx.tools.register(tool))
    }
  }
}
