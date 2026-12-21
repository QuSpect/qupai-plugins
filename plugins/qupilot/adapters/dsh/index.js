import { account, currentMember, grantSource, partnerSSO, SignInError } from '../../shared/account.js'
import { actions as hardware, follow, followed, HardwareError, vendors } from '../../shared/hardware.js'
import { accountSummary, flow } from './account.js'
import { Gateway } from './gateway.js'

export const name = 'qupilot'
export const inject = ['authorization', 'credentials', 'commands', 'tools', 'workingDirectory', 'fs', 'agents', 'connection']

const fault = error => ({ state: 'error', message: error instanceof SignInError
  ? error.message + (error.requiresLogin ? ' Run /qupilot login.' : '') : 'QuPai connection failed. Check your network and /qupilot status.' })
const help = 'QuPilot · /qupilot login · /qupilot login cli · /qupilot status · /qupilot logout'
const actions = new Set(['login', 'login code', 'login sso', 'login cli', 'status', 'cancel', 'logout'])

// DSH saves command results in the session even with recordInput disabled.
// Keep the device code and member identity exclusively on the authenticated
// account panel. The polling handle and personal key never leave the host.
function receipt(view) {
  const success = text => ({ kind: 'success', text })
  if (view.state === 'error') return { kind: 'error', text: view.message }
  if (view.state === 'pending') return success('Waiting for QuPai browser approval. Open QuPilot to go on.\n请打开 QuPilot 继续。')
  if (view.state === 'connected') {
    return success('QuPilot · QuPai · QuSpect MCP\n' + view.tools + ' tools'
      + (view.via === 'env' ? '\nConnected by QUPAI_API_KEY. Unset it and restart DSH to disconnect.' : ''))
  }
  if (view.state === 'disconnected') return success('Disconnected from DSH. Revoke the key in QuPai account settings if needed. CLI sign-in unchanged.')
  return success('Not connected to QuPai. QuSpect still runs locally without a sign-in. '
    + 'Sign in with /qupilot login for the hosted tools, or run /qupilot login cli to reuse a QuPai CLI sign-in.')
}

export function apply(ctx) {
  ctx.authorization.registerFlow(flow)
  const gateway = new Gateway(ctx)
  const lifetime = new AbortController()
  let attempt, problem
  ctx.effect(() => () => {
    lifetime.abort()
    attempt?.controller.abort()
    gateway.reset()
  }, 'qupilot.session')
  ctx.on('credentials/record-updated', key => {
    if (key === account) {
      problem = undefined
      gateway.reset()
    }
  })

  async function status(panel, signal) {
    if (attempt || ctx.authorization.describe(account)?.inFlight) {
      return { state: 'pending', code: panel ? attempt?.code : undefined, url: panel ? attempt?.url : undefined }
    }
    if (problem) return problem
    const tools = await gateway.discover(true)
    if (!tools) return { state: 'signed-out' }
    const member = panel ? await accountSummary(ctx.credentials, signal) : undefined
    const via = await grantSource(ctx.credentials)
    return { state: 'connected', tools: tools.size, member, ...(via === 'env' ? { via } : {}) }
  }

  async function start(method) {
    if (attempt || ctx.authorization.describe(account)?.inFlight) return
    problem = undefined
    const ready = Promise.withResolvers()
    const current = { controller: new AbortController() }
    attempt = current
    current.done = Promise.resolve().then(() => ctx.authorization.begin({
      key: account, method, signal: current.controller.signal,
      interaction: {
        notify({ code, url, open }) {
          if (attempt !== current || current.controller.signal.aborted) return
          current.code = code
          // A single-use ticket for this user, or the page of this sign-in. Only the account panel receives it.
          current.url = method === 'sso' ? url : open
          ready.resolve()
        },
        async prompt() { throw new SignInError('Unexpected sign-in prompt.') },
      },
    })).then(result => {
      if (!current.controller.signal.aborted && result.status === 'authorized') gateway.reset()
    }).catch(error => {
      if (!current.controller.signal.aborted) problem = fault(error)
    }).finally(() => {
      if (attempt === current) attempt = undefined
      ready.resolve()
    })
    await ready.promise
  }

  async function run(action, panel = false, signal = lifetime.signal) {
    try {
      signal.throwIfAborted()
      if (action.startsWith('login')) await start(action === 'login' ? 'device' : action.slice('login '.length))
      if (action === 'logout' || action === 'cancel') {
        const pending = attempt
        pending?.controller.abort()
        if (pending) ctx.authorization.cancel(account)
        await pending?.done
        problem = undefined
        if (action === 'logout') {
          gateway.reset()
          await ctx.credentials.deleteRecord(account)
          // A key from the environment outlives a local disconnect. Report
          // the connection that remains instead of claiming it ended.
          if (await grantSource(ctx.credentials) !== 'env') return { state: 'disconnected' }
        }
      }
      return await status(panel, signal)
    } catch (error) { return fault(error) }
  }

  ctx.commands.register({
    name: 'qupilot',
    description: 'QuPilot · Manage your QuPai account and QuSpect connection · 登录与管理 QuPai 账号',
    input: { hint: 'login | login cli | status | logout' },
    recordInput: false,
    async handler({ rawInput }) {
      const action = rawInput.trim()
      if (!actions.has(action)) return { kind: action ? 'error' : 'success', text: help }
      return receipt(await run(action))
    },
  })

  // DSH Connection owns admission and authentication. A custom header is
  // required, and a fixed action list is the entire surface of this route.
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/qupilot/account',
    methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      const action = request.headers.get('X-QuPilot-Action')
      const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
      if (request.method !== 'POST' || !actions.has(action) || new URL(request.url).search) {
        return Response.json({ state: 'invalid' }, { status: 400, headers })
      }
      const view = await run(action, true, AbortSignal.any([request.signal, lifetime.signal]))
      // Offered until signed in, where the platform set it up.
      if (view.state !== 'connected') {
        try {
          const sso = partnerSSO()
          if (sso) view.sso = { name: sso.name }
        } catch (error) { Object.assign(view, fault(error)) }
      }
      return Response.json(view, { headers })
    },
  }), 'qupilot.account')

  // A run on a real quantum processor, for the result card's button. The user starts each step on the page:
  // nothing here is a tool, and the model cannot reach it. The same admission as the account route, a custom
  // header, and a fixed list of steps. The user's QuPai key stays in this host; their vendor key passes through
  // already sealed for QuPai.
  // As in QuPai, the end of a run wakes the conversation: a background job of this session reads the run until
  // it ends, and DSH tells the session's model with a notice, not with a message of the user's. The job only
  // follows: stopping it leaves the task with the vendor as it is.
  const following = new Set(), told = new Set()
  async function followRun(input) {
    const want = followed(input)
    if (following.has(want.run)) return { following: true }
    if (told.has(want.run)) return { following: false, told: true }
    following.add(want.run)
    let started = false
    try {
      const jobs = ctx.get('jobs')
      if (!jobs) return { following: false, why: 'no-jobs' }
      if (!ctx.agents.get(want.session)) {
        const found = await ctx.get('sessionController')?.resolveAgent(want.session)
        if (!found || 'error' in found) return { following: false, why: 'no-session' }
      }
      jobs.start({
        kind: 'hardware-run', owner: want.session,
        label: (want.zh ? '真机执行 · ' : 'Hardware run · ') + vendors[want.provider].name[want.zh ? 'zh' : 'en'],
        run(job) {
          const op = new AbortController()
          const done = follow(want, { secret: async () => (await currentMember(ctx.credentials))?.secret,
            signal: AbortSignal.any([op.signal, lifetime.signal]), progress: line => job.updateProgress(line) })
            .then(end => {
              job.append(end.text + '\n')
              told.add(want.run)
              return { status: end.ok ? 'completed' : 'failed' }
            }, () => ({ status: 'killed' }))
            .finally(() => following.delete(want.run))
          return { cancel: () => op.abort(), done }
        },
      })
      started = true
      return { following: true }
    } catch (error) {
      if (error instanceof HardwareError) throw error
      return { following: false, why: typeof error?.code === 'string' && /^[A-Z_]{1,64}$/.test(error.code) ? error.code : 'failed' }
    } finally { if (!started) following.delete(want.run) }
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/qupilot/hardware',
    methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      const name = request.headers.get('X-QuPilot-Action') ?? ''
      const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
      const answer = (body, status = 200) => Response.json(body, { status, headers })
      if (request.method !== 'POST' || !(name === 'follow' || Object.hasOwn(hardware, name)) || new URL(request.url).search) return answer({ ok: false, code: 'invalid' }, 400)
      const step = hardware[name]
      let input
      try {
        const text = await request.text()
        if (text.length > 131072) throw new Error()
        input = text ? JSON.parse(text) : {}
        if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error()
      } catch { return answer({ ok: false, code: 'invalid' }, 400) }
      const signal = AbortSignal.any([request.signal, lifetime.signal])
      try {
        const member = await currentMember(ctx.credentials)
        if (!member) throw new HardwareError('signed-out')
        const result = await (name === 'follow' ? followRun(input) : step === hardware.overview ? step(member.secret, signal) : step(member.secret, input, signal))
        if ((await currentMember(ctx.credentials))?.secret !== member.secret) throw new HardwareError('signed-out')
        return answer({ ok: true, result })
      } catch (error) {
        if (error instanceof HardwareError) return answer({ ok: false, code: error.code, ...(error.detail ? { detail: error.detail } : {}) })
        return answer({ ok: false, code: error instanceof SignInError ? 'signed-out' : 'unreachable' })
      }
    },
  }), 'qupilot.hardware')
}
