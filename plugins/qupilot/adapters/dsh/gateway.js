import { circuitFiles } from '../../shared/figure-data.js'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { currentMember, SignInError } from '../../shared/account.js'
import { chipCalibration, chipProblem, chipTools, liveChips } from '../../shared/chips.js'
import { localResult, localSummary, showResult } from '../../shared/local.js'
import { sampleData } from '../../shared/sampling.js'
import { versusText } from '../../shared/versus.js'
import { allowed, checkQubo, circuitNames, connect, displayedCircuit } from '../../shared/quspect.js'

// DSH suppresses the prompt together with the tool loader in restricted agents.
const guide = ['../../prompts/qupilot.md', './prompt.md']
  .map(file => readFileSync(new URL(file, import.meta.url), 'utf8').trim()).join('\n\n')
const prefix = 'mcp__quspect__'
const ranker = readFileSync(new URL('../../skills/real-chips/scripts/rank_chips.py', import.meta.url), 'utf8')
// QuPai's own reading of the vendors' chips is loaded beside the reviewed QuSpect tools.
const offered = [...allowed, ...chipTools.map(tool => tool.name)]
// Not an error: a signed-out conversation continues on the user's machine.
const signedOut = 'QuPai is not connected, so no hosted QuSpect tool was loaded. Continue locally: read the '
  + 'sandbox-sdk skill, write the circuit as a Python script, run QuSpect on this machine and draw its files with '
  + prefix + 'show_result. Only emulating a chip, running on a real one, or a machine that cannot run QuSpect needs QuPai: '
  + 'for those the user can click QuPilot or run /qupilot login. Never ask for a key in chat.'
const descriptions = {
  render_circuit_svg: 'Render QuSpect code and save the SVG, Python source and available QASM/QSAL exports in the session directory. DSH Web displays the diagram and source inline. Do not embed a second image, print paths, draw a text diagram or paste code unless requested.',
  run_sampling: 'Sample a measured QuSpect circuit (code or qasm) on the QuPai simulator, up to 20 qubits. Use it when the user wants to run the circuit on a real quantum processor (its card has the button for that), beside a chip emulation, or when QuSpect cannot run on this machine. Use qc.measure_all(). Default 1024 shots. Supply seed for a reproducible sample. Use a brief label in the user’s language without repeating shots or seed. DSH Web charts the returned counts and frequencies. Summarize the result briefly. Give a table only when requested. A single measurement basis cannot distinguish a Bell pair from a matching classical mixture. Only run statistical tests when requested.',
}

// The optional PNG is a workspace export. The client displays the original SVG.
async function preview(svg) {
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

// Where this conversation may write, by its own workspace policy.
async function workspace(ctx, exec) {
  if (!exec.agent || exec.host) throw new Error('Cannot save QuSpect files in this session.')
  const cwd = await ctx.workingDirectory.ensure(exec.agent, exec.signal)
  const policy = ctx.get('sandboxPolicy')?.resolve({ session: exec.agent.session })
  if (ctx.fs.sandboxMode !== undefined && !policy) throw new Error('Missing DSH workspace policy.')
  return { cwd, policy }
}

async function saveCircuit(ctx, exec, result) {
  const files = displayedCircuit(result)
  if (!files) throw new Error('No safe QuSpect diagram was returned.')
  const { cwd, policy } = await workspace(ctx, exec)
  const folder = 'quspect-' + randomUUID()
  const saved = []
  for (const [path, key] of Object.entries(circuitNames)) {
    const text = files[key]
    if (!text) continue
    const relative = folder + '/' + path
    const target = await ctx.fs.resolve(relative, { cwd, signal: exec.signal })
    await ctx.fs.writeText(target, text, { kind: 'createIfAbsent' }, exec.signal, policy)
    saved.push(relative)
    if (path === 'circuit.svg') {
      const png = await preview(text)
      if (png) {
        const image = folder + '/circuit.png'
        const target = await ctx.fs.resolve(image, { cwd, signal: exec.signal })
        await ctx.fs.writeBytes(target, png, { kind: 'createIfAbsent' }, exec.signal, policy)
        saved.unshift(image)
      }
    }
  }
  const note = 'DSH Web displays a circuit card. Do not embed or present it again.'
  return { summary: note + ' Saved files:\n' + saved.join('\n'), ...files }
}

// Files a script on this machine saved. They are read inside the session's file system, never from QuPai,
// and reach the page as presentation metadata, as a hosted diagram does.
async function readLocal(ctx, exec) {
  if (!exec.agent || exec.host) throw new Error('Cannot read QuSpect files in this session.')
  const cwd = await ctx.workingDirectory.ensure(exec.agent, exec.signal)
  return async (path, limit) => {
    const entry = await ctx.fs.lstat(path, { cwd }, exec.signal)
    if (entry?.type !== 'file') throw new Error('There is no file at ' + path + '. Run the script first, then give the path it saved.')
    const target = await ctx.fs.resolve(path, { cwd, signal: exec.signal })
    return new TextDecoder().decode(await ctx.fs.readBytes(target, exec.signal, limit))
  }
}

function localTool(ctx) {
  return {
    name: prefix + showResult.name,
    description: showResult.description + ' DSH Web draws the cards. Do not embed the files again, print their paths or draw a text diagram.',
    parameters: showResult.inputSchema,
    output: {
      schema: {
        type: 'object', additionalProperties: false, required: ['summary'],
        properties: { summary: { type: 'string' }, svg: { type: 'string' }, source: { type: 'string' }, counts: { type: 'string' },
          ranking: { type: 'string' } },
      },
      render: (_, value) => [{ type: 'text', text: value.summary }],
      presentationMeta: (_, { svg, source, counts, ranking }) => ({ quspect: { version: 1, kind: 'local',
        ...(svg ? { files: circuitFiles({ svg, source }) } : {}), ...(counts ? { counts } : {}), ...(ranking ? { ranking } : {}) } }),
    },
    async execute(args, exec) {
      const result = await localResult(args, await readLocal(ctx, exec))
      return { summary: 'DSH Web shows this local run as cards.\n' + localSummary(result), ...result.files,
        ...(result.counts ? { counts: result.counts } : {}), ...(result.ranking ? { ranking: result.ranking } : {}) }
    },
  }
}

// The chips are read with the account that is signed in now, and a file goes into this conversation's workspace.
function chipTool(ctx, { name, description, inputSchema }) {
  const live = name === 'live_chips'
  return {
    name: prefix + name, parameters: inputSchema,
    description: description + (live ? ' DSH Web shows the chips as a card. Do not repeat the table.' : ''),
    output: {
      schema: { type: 'object', additionalProperties: false, required: ['summary'], properties: { summary: { type: 'string' }, chips: { type: 'string' } } },
      render: (_, value) => [{ type: 'text', text: value.summary }],
      presentationMeta: (_, { chips }) => chips ? { quspect: { version: 1, kind: 'chips', chips } } : null,
    },
    async execute(args, exec) {
      const member = await currentMember(ctx.credentials)
      if (!member) throw new Error('QuPai is not connected. The user can click QuPilot or run /qupilot login.')
      try {
        if (live) {
          const { text, data } = await liveChips(member.secret, args, exec.signal)
          return { summary: text, ...(data ? { chips: data } : {}) }
        }
        const { cwd, policy } = await workspace(ctx, exec)
        const folder = 'quspect-' + randomUUID()
        const write = async (file, text) => {
          const path = folder + '/' + file
          await ctx.fs.writeText(await ctx.fs.resolve(path, { cwd, signal: exec.signal }), text, { kind: 'createIfAbsent' }, exec.signal, policy)
          return path
        }
        return { summary: await chipCalibration(member.secret, args, { write, ranker }, exec.signal) }
      } catch (error) {
        exec.signal?.throwIfAborted()
        throw error.code || error instanceof SignInError ? new Error(chipProblem(error)) : error
      }
    },
  }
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

// An emulated chip is said beside the perfect computer the card draws it with.
const emulatedOutput = {
  ...samplingOutput,
  render(args, text) {
    const sample = sampleData(text, 'emulated')
    return [...samplingOutput.render(args, text), ...(sample?.versus ? [{ type: 'text', text: versusText(sample.versus, sample.chip) }] : [])]
  },
}

function definition(ctx, tool) {
  const rawName = tool.name
  return {
    name: prefix + rawName, description: descriptions[rawName] ?? tool.description, parameters: tool.inputSchema,
    output: rawName === 'render_circuit_svg' ? circuitOutput
      : rawName === 'emulate_on_device' ? emulatedOutput : ['run_sampling', 'run_noisy_sampling'].includes(rawName) ? samplingOutput : textOutput,
    async execute(args, exec) {
      const result = await tool.invoke(args, exec.signal)
      const text = result.content.filter(block => block.type === 'text').map(block => block.text).join('\n')
      if (result.isError) throw new Error(text || 'QuPai MCP tool failed.')
      if (rawName === 'render_circuit_svg') return saveCircuit(ctx, exec, result)
      const output = text || JSON.stringify(result.structuredContent)
      if (!output) throw new Error('No readable MCP result.')
      return rawName === 'solve_qubo' ? checkQubo(args.matrix, output, 'DSH') : output
    },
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
      description: 'Load hosted QuSpect tools on QuPai for this conversation. Load them to emulate a chip with its errors, to sample a circuit '
        + 'the user wants to run on a real quantum processor, to see which real chips are online and how they are calibrated (live_chips, chip_calibration), '
        + 'or when QuSpect cannot run on this machine or the user asks for QuPai. '
        + 'For anything else read the sandbox-sdk skill, run QuSpect on this machine and call ' + prefix + 'show_result. '
        + 'Request only the short names needed, then call each with prefix ' + prefix + '. '
        + 'Loading tools never runs them. Load a missing tool here if it is absent after resuming. '
        + 'Without a QuPai sign-in nothing loads and the reply says how to run QuSpect locally.',
      parameters: {
        type: 'object', required: ['tools'], additionalProperties: false,
        properties: { tools: { type: 'array', minItems: 1, items: { type: 'string', enum: offered } } },
      },
      output: textOutput,
      execute: ({ tools }, { agent }) => this.load(tools, agent),
    })
    ctx.tools.register(localTool(ctx))
    // Native DSH request headers retain tool names across a restart. Restore
    // those names from the live grant and listing, never the saved schemas or
    // arguments. An offline service must not block opening the conversation.
    ctx.on('agent/created', async ({ agent, source, signal }) => {
      if (source !== 'resume' && source !== 'compact') return
      const previous = agent.session.requestHeader()?.tools
      if (signal?.aborted || !Array.isArray(previous)) return
      const declared = new Set(previous.map(tool => tool?.name))
      const names = offered.filter(name => declared.has(prefix + name))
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
      this.pending = connect({
        credentials: this.ctx.credentials, secret: member.secret, clientName: 'QuPilot-DSH', signal, invalidate,
        loginHint: 'Run /qupilot login.',
      }).then(({ catalog, check }) => ({
        catalog: new Map([...[...catalog].map(([name, tool]) => [name, definition(this.ctx, tool)]),
          ...chipTools.map(tool => [tool.name, chipTool(this.ctx, tool)])]), check,
      })).catch(error => {
        invalidate()
        throw error
      })
    }
    return (await this.pending).catalog
  }

  async load(names, agent) {
    if (!agent || !names.length || !names.every(name => offered.includes(name))) {
      throw new Error('Choose QuSpect tools from the listed names.')
    }
    const catalog = await this.discover()
    if (!catalog) return signedOut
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
