import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { origin } from './account.js'
import { vendorNames } from './chip-data.js'

// A run on a real quantum processor is started by the user, on a result they see, with their own key for the
// vendor. No tool offers it to the model. QuPai compiles, sends and follows the run as it does for its own web
// app: the same result action, on a stored simulation of the same circuit.
//
// Each vendor is registered here with its own behaviour. An id that is not listed is refused.
export const vendors = Object.freeze({
  logicqubit: { action: 'hardware-verification', named: false, name: vendorNames.logicqubit },
  baqis: { action: 'hardware-verification-baqis', named: true, name: vendorNames.baqis, block: 1024 },
  originq: { action: 'hardware-verification-originq', named: true, name: vendorNames.originq, corrected: true },
  tianyan: { action: 'hardware-verification-tianyan', named: true, name: vendorNames.tianyan, corrected: true, unstoppable: true },
})
const sourceTool = 'quspect.run_sampling'
const product = { product_id: 'qupilot', agent_id: 'pilot' }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const jwe = /^[A-Za-z0-9_-]+\.\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const positive = n => Number.isSafeInteger(n) && n > 0
const natural = n => Number.isSafeInteger(n) && n >= 0

// A code the page says in the user's language, with at most a short note from QuPai. No response body, key or
// credential is part of it.
export class HardwareError extends Error {
  constructor(code, detail) {
    super(code)
    this.code = code
    this.detail = detail
  }
}
const note = (value, secret) => typeof value === 'string' && value.trim() && !value.includes(secret)
  ? value.replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim().slice(0, 400) : undefined

function vendor(id) {
  if (typeof id !== 'string' || !Object.hasOwn(vendors, id)) throw new HardwareError('refused')
  return vendors[id]
}
function id(value) {
  if (typeof value !== 'string' || !uuid.test(value)) throw new HardwareError('refused')
  return value
}

export async function ask(secret, method, path, body, signal, { base = origin, bearer = secret } = {}) {
  let response
  try {
    response = await fetch(base + path, {
      method, redirect: 'error', cache: 'no-store',
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + bearer,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
    })
  } catch {
    signal.throwIfAborted()
    throw new HardwareError('unreachable')
  }
  const data = await response.json().catch(() => undefined)
  return { status: response.status, data }
}

export function refusal({ status, data }, secret) {
  const type = typeof data?.type === 'string' ? data.type : ''
  if (status === 401) return new HardwareError('signed-out')
  if (status === 402) return new HardwareError('credit')
  if (status === 403) return new HardwareError(type.endsWith(':feature-disabled') ? 'disabled' : 'denied')
  if (status === 409 && type.endsWith(':credential-required')) return new HardwareError('key-needed')
  if (status === 409) return new HardwareError('busy-thread')
  if (status === 429) return new HardwareError('busy')
  if (status >= 500) return new HardwareError('unavailable')
  return new HardwareError('refused', note(data?.detail, secret))
}

// What the page needs before a key can be typed: who the key is sealed for, the key to seal it to, and each
// vendor this deployment offers with whether the user's key is saved (its last characters only).
export async function overview(secret, signal) {
  const [me, key, ...saved] = await Promise.all([
    ask(secret, 'GET', '/v1/me', undefined, signal),
    ask(secret, 'GET', '/v1/credential-encryption-key', undefined, signal),
    ...Object.keys(vendors).map(name => ask(secret, 'GET', '/v1/external-credentials/' + name, undefined, signal)),
  ])
  if (me.status !== 200) throw refusal(me, secret)
  const tenant = me.data?.current_tenant_id, user = me.data?.user?.id
  const enc = key.status === 200 && Array.isArray(key.data?.keys)
    ? key.data.keys.find(k => k?.use === 'enc' && k.alg === 'ECDH-ES' && k.kty === 'EC' && k.crv === 'P-256') : undefined
  const list = []
  Object.keys(vendors).forEach((name, i) => {
    const answer = saved[i]
    if (answer.status === 200 && record(answer.data)) list.push(vendorView(name, answer.data))
    else if (answer.status === 403 && String(answer.data?.type).endsWith(':feature-disabled')) list.push({ id: name, name: vendors[name].name, disabled: true })
    // Any other answer: this deployment does not offer the vendor.
  })
  return {
    vendors: list,
    seal: typeof tenant === 'string' && typeof user === 'string' && enc?.kid && enc.x && enc.y
      ? { tenant, user, key: { kid: enc.kid, x: enc.x, y: enc.y } } : null,
  }
}

function vendorView(name, data) {
  const { block, corrected, unstoppable } = vendors[name]
  let signup
  try {
    const url = new URL(data.signup_url)
    if (url.protocol === 'https:' && !url.username && !url.password) signup = url.href
  } catch { /* no page to send the user to */ }
  return {
    id: name, name: vendors[name].name, configured: data.configured === true,
    ...(typeof data.masked_suffix === 'string' && /^[\x21-\x7e]{1,8}$/.test(data.masked_suffix) ? { suffix: data.masked_suffix } : {}),
    ...(signup ? { signup } : {}), ...(block ? { block } : {}), ...(corrected ? { corrected } : {}), ...(unstoppable ? { unstoppable } : {}),
  }
}

// The key arrives already sealed for QuPai (shared/seal.js): this host only carries it.
export async function saveKey(secret, { provider, sealed }, signal) {
  vendor(provider)
  if (typeof sealed !== 'string' || sealed.length > 8192 || !jwe.test(sealed)) throw new HardwareError('refused')
  const answer = await ask(secret, 'PUT', '/v1/external-credentials/' + provider, { secret_jwe: sealed }, signal)
  if (answer.status === 409 && String(answer.data?.type).endsWith(':stale-encryption-key')) throw new HardwareError('stale-key')
  // The payload names the user and the time: a clock more than five minutes off is what is left to differ.
  if (answer.status === 400) throw new HardwareError('clock')
  if (answer.status !== 200 || !record(answer.data)) throw refusal(answer, secret)
  return { vendor: vendorView(provider, answer.data) }
}

export const deviceBase = origin + '/qdev-api'
export async function deviceToken(secret, signal) {
  const answer = await ask(secret, 'POST', '/v1/subsystem-tokens', { audience: 'qupai-device-catalog' }, signal)
  if (answer.status !== 201 || typeof answer.data?.token !== 'string') throw refusal(answer, secret)
  return answer.data.token
}

// The vendor's machines as QuPai's device service last read them with the user's key. A read never waits for
// the vendor: one that has nothing yet says so, and the page asks again.
export async function devices(secret, { provider }, signal) {
  vendor(provider)
  const bearer = await deviceToken(secret, signal)
  const at = '/v1/providers/' + provider
  let answer = await ask(secret, 'GET', at + '/devices', undefined, signal, { base: deviceBase, bearer })
  if (answer.status !== 200 || !record(answer.data)) throw refusal(answer, secret)
  let seen = answer.data
  const working = () => ['queued', 'running'].includes(seen.refresh?.state)
  // A reading that failed stays as it is until the key changes: asking again would only repeat the vendor's answer.
  if (seen.configured === true && seen.refresh?.state === 'idle' && (seen.stale === true || !Array.isArray(seen.data))) {
    answer = await ask(secret, 'POST', at + '/refresh', undefined, signal, { base: deviceBase, bearer })
    if ((answer.status === 202 || answer.status === 200) && record(answer.data)) seen = answer.data
  }
  if (seen.configured !== true) throw new HardwareError('key-needed')
  const list = Array.isArray(seen.data) ? seen.data.filter(d => record(d) && typeof d.target === 'string' && d.target && d.target.length <= 256)
    .map(d => ({
      target: d.target, online: d.online === true ? true : d.online === false ? false : null,
      qubits: natural(d.num_qubits) ? d.num_qubits : null,
      connected: natural(d.largest_connected_qubits) ? d.largest_connected_qubits : null,
      queue: natural(d.queue_depth) ? d.queue_depth : null,
    })) : null
  const error = typeof seen.refresh?.error === 'string' ? seen.refresh.error : null
  return { devices: list, loading: working() || (!list && !error),
    ...(error && !working() ? { problem: error === 'credential_invalid' ? 'key-invalid' : 'vendor' } : {}) }
}

async function turnEnd(secret, turn, signal, limit = 90000) {
  const until = Date.now() + limit
  for (;;) {
    const answer = await ask(secret, 'GET', '/v1/turns/' + turn, undefined, signal)
    if (answer.status !== 200) throw refusal(answer, secret)
    const status = answer.data?.status
    if (status === 'succeeded') return
    if (status === 'failed' || status === 'cancelled') throw new HardwareError('source-failed', note(answer.data?.error, secret))
    if (Date.now() > until) throw new HardwareError('slow')
    await delay(700, undefined, { signal })
  }
}

// The counts of the simulation QuPai has just repeated, from the finished turn's record.
async function repeated(secret, turn, call, signal) {
  let text
  try {
    const response = await fetch(origin + '/v1/turns/' + turn + '/events', {
      headers: { Authorization: 'Bearer ' + secret, Accept: 'text/event-stream' }, redirect: 'error', cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
    })
    if (response.status === 200) text = await response.text()
  } catch { signal.throwIfAborted() }
  for (const line of (text ?? '').split('\n')) {
    if (!line.startsWith('data:')) continue
    try {
      const block = JSON.parse(line.slice(5)).data?.content_block
      if (block?.type !== 'tool_result' || block.tool_use_id !== call) continue
      const said = typeof block.content === 'string' ? block.content : block.content?.find(part => part?.type === 'text')?.text
      const counts = JSON.parse(said).counts
      if (record(counts)) return counts
    } catch { /* not the result */ }
  }
  throw new HardwareError('unavailable')
}

// The simulation the page shows, run once more by QuPai in a conversation of the user's own with the same
// circuit, shots and seed: QuPai keeps it as the result a hardware run is compared with. Nothing is sent to a
// vendor here. The conversation is of the kind QuPai keeps a result action's turns in (action): the user's own
// lists of conversations there leave it out, since it holds no words of theirs.
export async function prepare(secret, { provider, run, thread, title }, signal) {
  const { action } = vendor(provider)
  if (!record(run) || typeof run.code !== 'string' || !run.code.trim() || run.code.length > 65536) throw new HardwareError('refused')
  const args = { code: run.code }
  if (run.shots !== undefined) { if (!positive(run.shots) || run.shots > 1_000_000) throw new HardwareError('refused'); args.shots = run.shots }
  if (run.seed !== undefined) { if (!natural(run.seed)) throw new HardwareError('refused'); args.seed = run.seed }
  if (run.parameters !== undefined) {
    const items = record(run.parameters) ? Object.entries(run.parameters) : null
    if (!items || items.length > 1024 || !items.every(([, value]) => Number.isFinite(value))) throw new HardwareError('refused')
    args.parameters = run.parameters
  }
  // The counts on the card. Up to six qubits QuPai repeats the run: the same circuit, shots and seed give the same
  // ones. A wider run it does not repeat: it records them beside the circuit, as for a run in its own sandbox.
  const expected = run.counts === undefined ? undefined : record(run.counts) ? Object.entries(run.counts) : []
  if (expected && (!expected.length || expected.length > 4096
    || !expected.every(([state, n]) => /^[01]{1,64}$/.test(state) && state.length === expected[0][0].length && positive(n)))) throw new HardwareError('refused')
  const recording = expected?.[0][0].length > 6
  if (recording) { args.counts = run.counts; delete args.shots; delete args.seed }
  if (thread === undefined) {
    const made = await ask(secret, 'POST', '/v1/threads', { ...product, title: typeof title === 'string' ? title.slice(0, 80) : '', kind: 'action' }, signal)
    // A QuPai that does not take a source from a plugin yet does not know the kind, and makes no conversation.
    if (made.status === 400) throw new HardwareError('unsupported')
    if (made.status !== 201 && made.status !== 200) throw refusal(made, secret)
    thread = made.data?.id
  }
  id(thread)
  const request = randomUUID()
  const started = await ask(secret, 'POST', '/v1/threads/' + thread + '/tool-actions/source',
    { action_id: action, tool: sourceTool, arguments: args, request_id: request }, signal)
  // A QuPai that does not take a source from a plugin yet has no such route.
  if (started.status === 404 || started.status === 405) throw new HardwareError('unsupported')
  if (started.status !== 202 || !uuid.test(String(started.data?.id))) throw refusal(started, secret)
  await turnEnd(secret, started.data.id, signal)
  const call = 'source-' + request
  if (expected && !recording) {
    const counts = Object.entries(await repeated(secret, started.data.id, call, signal)).filter(([, n]) => n)
    if (counts.length !== expected.length || !counts.every(([state, n]) => run.counts[state] === n)) throw new HardwareError('differs')
  }
  return { thread, turn: started.data.id, call }
}

function previewOf(answer, secret) {
  const data = answer.data
  // Over six qubits the circuit is compiled in a sandbox of QuPai's, which takes a minute or two: compiled() asks for it.
  if (answer.status === 202 && uuid.test(String(data?.preview_job?.id))) return { compiling: data.preview_job.id }
  // A QuPai that starts that sandbox only for its own page says so.
  if (answer.status === 403 && /compiles a hardware run/.test(data?.detail)) throw new HardwareError('too-wide')
  // The sandbox reads the vendor's devices through a route each organization is admitted to.
  if (answer.status === 503 && /no \S+ route you may use/.test(data?.detail)) throw new HardwareError('no-route')
  if (answer.status !== 200 || !record(data)) throw refusal(answer, secret)
  const said = Array.isArray(data.content) ? data.content.filter(b => b?.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n') : ''
  if (data.isError) throw new HardwareError('preview-refused', note(said, secret))
  let payload = data.structuredContent
  if (payload == null && said) { try { payload = JSON.parse(said) } catch { /* checked below */ } }
  if (record(payload) && 'result' in payload) payload = payload.result
  if (!record(payload) || payload.status !== 'preview' || typeof payload.preview_id !== 'string' || !payload.preview_id || payload.preview_id.length > 128
    || typeof payload.target !== 'string' || !positive(payload.shots) || !record(payload.compilation)) throw new HardwareError('unavailable')
  const c = payload.compilation
  const qids = [payload.qids, c.qids].find(list => Array.isArray(list) && list.length && list.length <= 64 && list.every(natural))
  return {
    preview: payload.preview_id, target: payload.target.slice(0, 256), shots: positive(c.shots) ? c.shots : payload.shots,
    ...(qids ? { qids } : {}), ...(natural(c.swap_count) ? { swaps: c.swap_count } : {}),
    ...(payload.paid_machine === true ? { paid: true } : {}),
    ...(note(payload.readout_correction_note, secret) ? { readout: note(payload.readout_correction_note, secret) } : {}),
    ...(note(c.layout_note, secret) ? { layout: note(c.layout_note, secret) } : {}),
  }
}

// QuPai compiles the circuit for the chosen machine and answers what would be sent. Nothing is sent yet.
export async function preview(secret, { provider, thread, turn, call, target, shots }, signal) {
  const { action, named } = vendor(provider)
  if (typeof call !== 'string' || !/^source-[0-9a-f-]{36}$/.test(call) || typeof target !== 'string' || !target || target.length > 256
    || !positive(shots) || shots > 1_000_000) throw new HardwareError('refused')
  const answer = await ask(secret, 'POST', '/v1/threads/' + id(thread) + '/tool-actions/preview', {
    source_turn_id: id(turn), source_tool_call_id: call, action_id: action,
    arguments: { target, shots, layout_mode: 'auto', qids: [], ...(named ? { provider } : {}) },
  }, signal)
  return previewOf(answer, secret)
}

// A circuit QuPai is compiling in its sandbox: the preview once it is done.
export async function compiled(secret, { thread, job }, signal) {
  const answer = await ask(secret, 'GET', '/v1/threads/' + id(thread) + '/tool-actions/preview-jobs/' + id(job), undefined, signal)
  if (answer.status !== 200) throw refusal(answer, secret)
  const { state, preview: made, error } = record(answer.data) ? answer.data : {}
  if (state === 'compiling') return { compiling: job }
  if (state === 'failed') throw new HardwareError('preview-refused', note(error, secret))
  if (state !== 'ready' || made?.preview_id !== job) throw new HardwareError('unavailable')
  return previewOf({ status: 200, data: { structuredContent: made } }, secret)
}

// The user's confirmation of that preview: QuPai sends it to the vendor with the user's key. `request` makes a
// repeat of the same click the same run.
export async function execute(secret, { provider, thread, turn, preview: previewId, request }, signal) {
  const { action } = vendor(provider)
  if (typeof previewId !== 'string' || !previewId || previewId.length > 128) throw new HardwareError('refused')
  const answer = await ask(secret, 'POST', '/v1/threads/' + id(thread) + '/tool-actions',
    { source_turn_id: id(turn), action_id: action, preview_id: previewId, request_id: id(request) }, signal)
  if (answer.status !== 202 || !uuid.test(String(answer.data?.id))) throw refusal(answer, secret)
  return { run: answer.data.id }
}

function countsOf(value, limit = 4096) {
  if (!record(value)) return null
  const items = Object.entries(value)
  if (!items.length || items.length > limit || !items.every(([state, n]) => /^[01]{1,128}$/.test(state) && state.length === items[0][0].length && natural(n))) return null
  // An object lists integer-like keys ("10") ahead of the others ("01"): the order here is the counts' own.
  return items.sort(([a, n], [b, m]) => m - n || a.localeCompare(b))
}
const unit = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1

// The run as QuPai follows it: waiting, its place in the vendor's queue, then the counts and how far they are
// from the simulation.
export async function status(secret, { run }, signal) {
  const [turn, jobs] = await Promise.all([
    ask(secret, 'GET', '/v1/turns/' + id(run), undefined, signal),
    ask(secret, 'GET', '/v1/turns/' + run + '/jobs', undefined, signal),
  ])
  if (turn.status !== 200) throw refusal(turn, secret)
  const list = jobs.status === 200 ? (Array.isArray(jobs.data) ? jobs.data : Array.isArray(jobs.data?.items) ? jobs.data.items : []) : []
  const job = list.find(j => j?.kind === 'hardware')
  if (!job) {
    const state = turn.data?.status
    if (state === 'failed' || state === 'cancelled') return { state: 'failed', error: note(turn.data?.error, secret) }
    return { state: 'starting' }
  }
  const detail = record(job.detail) ? job.detail : {}
  const view = { state: ['submitted', 'running', 'succeeded', 'failed', 'cancelled', 'lost'].includes(job.status) ? job.status : 'running',
    job: uuid.test(String(job.id)) ? job.id : undefined, stopping: job.cancel_requested === true }
  const progress = detail.progress
  if (record(progress) && ['queued', 'running', 'sent'].includes(progress.phase)) {
    view.phase = progress.phase
    if (positive(progress.queue_position)) view.position = progress.queue_position
  }
  if (note(detail.error, secret)) view.error = note(detail.error, secret)
  if (typeof detail.target === 'string') view.target = detail.target.slice(0, 256)
  if (typeof detail.cloud_job_id === 'string' && /^[\x21-\x7e]{1,128}$/.test(detail.cloud_job_id)) view.vendorJob = detail.cloud_job_id
  const hardware = record(detail.hardware) ? countsOf(detail.hardware.counts) : null
  const baseline = record(detail.baseline?.result) ? countsOf(detail.baseline.result.counts) : null
  if (hardware) {
    view.hardware = { rows: hardware, shots: positive(detail.hardware.shots) ? detail.hardware.shots : null,
      corrected: detail.hardware.counts_kind === 'readout_corrected_estimate', partial: detail.hardware.counts_truncated === true }
    if (baseline && positive(detail.baseline.result.shots)) view.simulation = { rows: baseline, shots: detail.baseline.result.shots }
    const c = detail.comparison
    if (record(c) && unit(c.tvd) && unit(c.fidelity)) view.comparison = { tvd: c.tvd, fidelity: c.fidelity }
  }
  return view
}

// Asks the vendor to stop the run. A vendor that takes no cancellation keeps running it, and the job says so.
export async function stop(secret, { job }, signal) {
  const answer = await ask(secret, 'POST', '/v1/jobs/' + id(job) + '/cancel', undefined, signal)
  if (answer.status >= 300) throw refusal(answer, secret)
  return { stopping: true }
}

const live = ['starting', 'submitted', 'running']
const percent = n => (n * 100).toFixed(n > 0 && n < .001 ? 2 : 1) + '%'

// What the conversation's model reads once a run has ended: the two distributions and the two distances. The
// model had no part in the run and reads nothing else of it.
export function reading(view, provider, zh) {
  const t = (en, cn) => zh ? cn : en
  const title = [vendors[provider]?.name[zh ? 'zh' : 'en'], view.target].filter(Boolean).join(' · ')
  if (!view.hardware) {
    const how = view.state === 'cancelled' ? t('was cancelled', '已取消') : view.state === 'lost' ? t('was lost: QuPai can no longer read it', '已丢失：QuPai 读不到这个任务了')
      : t('failed', '失败')
    return t('Hardware run: the task on ' + title + ' ' + how + (view.error ? ' (' + view.error + ')' : '') + '. It has no counts. Say so briefly and run nothing again.',
      '真机执行：' + title + ' 上的任务' + how + (view.error ? '（' + view.error + '）' : '') + '，没有测量结果。请简要说明，不要重新运行。')
  }
  const sim = new Map(view.simulation?.rows ?? []), hard = new Map(view.hardware.rows)
  const simShots = view.simulation?.shots, hardShots = view.hardware.rows.reduce((n, [, c]) => n + c, 0)
  const top = s => Math.max(simShots ? s.sim / simShots : 0, hardShots ? s.hard / hardShots : 0)
  const states = [...new Set([...hard.keys(), ...sim.keys()])].map(state => ({ state, sim: sim.get(state) ?? 0, hard: hard.get(state) ?? 0 }))
    .sort((a, b) => top(b) - top(a) || a.state.localeCompare(b.state))
  const shown = states.slice(0, 16)
  // Corrected counts are estimates and need not add up to the shots: a share of what was counted, no denominator.
  const part = (n, of) => n + ' (' + percent(of ? n / of : 0) + ')'
  const lines = [
    t('Hardware run result: ', '真机执行结果：') + title + (view.hardware.shots ? t(', ' + view.hardware.shots + ' shots on the device', '，真机采样 ' + view.hardware.shots + ' 次') : '')
      + (view.hardware.corrected ? t(' (readout-corrected estimate)', '（读出校正后的估计）') : '') + t('.', '。'),
    '',
    simShots ? t('Outcome: simulation (' + simShots + ' shots), hardware', '测量态：模拟（' + simShots + ' 次），真机') : t('Outcome: hardware', '测量态：真机'),
    ...shown.map(s => s.state + ': ' + (simShots ? part(s.sim, simShots) + ', ' : '') + part(s.hard, hardShots)),
  ]
  if (states.length > shown.length || view.hardware.partial) lines.push(t('Further outcomes are not listed.', '还有测量态未列出。'))
  if (view.comparison) lines.push('', t('Total variation distance ', '总变差距离 ') + view.comparison.tvd.toFixed(4) + t(', classical fidelity ', '，经典分布保真度 ')
    + view.comparison.fidelity.toFixed(4) + t(' (of the outcome distributions, not of the quantum state).', '（比较的是测量结果的分布，不是量子态）。'))
  lines.push('', t('This ran on a real quantum processor, started by the user. Compare it with the ideal simulation of the same circuit and say briefly what differs and where the difference is likely to come from. Do not run anything again.',
    '这是用户发起、在真实量子处理器上运行的结果。请对照同一线路的理想模拟，简要分析两者的差异和可能的来源，不要重新运行。'))
  return lines.join('\n')
}

// What a follower of a run is asked for: the run, its vendor and the language of the conversation.
export function followed(input) {
  vendor(input.provider)
  if (typeof input.session !== 'string' || !/^[\x21-\x7e]{1,128}$/.test(input.session)) throw new HardwareError('refused')
  return { session: input.session, run: id(input.run), provider: input.provider, zh: input.lang === 'zh' }
}

// Reads a run until it ends, for the host's background job. `secret` answers the user's QuPai key now, or nothing
// once they signed out. QuPai follows the run whether or not anyone reads it.
export async function follow({ run, provider, zh }, { secret, signal, progress = () => {}, pause = delay }) {
  const t = (en, cn) => zh ? cn : en
  for (let tries = 0; ; tries++) {
    signal.throwIfAborted()
    const key = await secret()
    if (!key) return { ok: false, text: t('Hardware run: the QuPai sign-in ended, so the task is no longer followed here.', '真机执行：QuPai 登录已结束，这里不再跟踪这个任务。') }
    let view
    try { view = await status(key, { run }, signal) } catch (error) {
      signal.throwIfAborted()
      if (error?.code !== 'unreachable') return { ok: false, text: t('Hardware run: the task can no longer be read.', '真机执行：这个任务已无法读取。') }
    }
    if (view && !live.includes(view.state)) return { ok: view.state === 'succeeded' && !!view.hardware, text: reading(view, provider, zh) }
    if (view) progress(view.state === 'starting' ? t('sending to the vendor', '正在提交到厂商') : view.phase === 'running' ? t('running on the device', '运行中')
      : view.position ? t('queued, position ' + view.position, '排队中，第 ' + view.position + ' 位') : t('queued', '排队中'))
    await pause(tries < 40 ? 3000 : 10000, undefined, { signal })
  }
}

export const actions = Object.freeze({ overview, 'save-key': saveKey, devices, prepare, preview, compiled, execute, status, stop })
