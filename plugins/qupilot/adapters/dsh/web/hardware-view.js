import { sealCredential, sealable } from '../../../shared/seal.js'

const chip = 'M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3M7 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm3 4h4v4h-4z'
const live = ['starting', 'submitted', 'running']
const share = n => (n * 100).toFixed(n > 0 && n < .001 ? 2 : 1) + '%'

// What the browser keeps of a card's run, so a reload finds the run QuPai is still following. Ids only.
const slot = id => 'qupilot.hardware.' + id
function remembered(id) {
  try {
    const v = JSON.parse(localStorage.getItem(slot(id)))
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
  } catch { return {} }
}
function remember(id, value) {
  try { localStorage.setItem(slot(id), JSON.stringify(value)) } catch { /* the run goes on in QuPai without it */ }
}

class Refused extends Error {
  constructor(code, detail) { super(code); this.code = code; this.detail = detail }
}
async function ask(action, body, signal) {
  let data
  try {
    const response = await fetch('api/qupilot/hardware', {
      method: 'POST', credentials: 'same-origin', mode: 'same-origin', redirect: 'error', cache: 'no-store',
      headers: { 'X-QuPilot-Action': action, 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}), signal: AbortSignal.any([signal, AbortSignal.timeout(120000)]),
    })
    data = await response.json()
  } catch {
    signal.throwIfAborted()
    throw new Refused('unreachable')
  }
  if (data?.ok !== true || !data.result) throw new Refused(data?.code || 'unreachable', data?.detail)
  return data.result
}

const pause = (ms, signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(resolve, ms)
  signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason) }, { once: true })
})

// The user starts a run on a real processor from the sampling they see, with their own key for the vendor.
// QuPai compiles, sends and follows it. Each step waits for the user: nothing here runs by itself.
export function hardwareRuns(React, t, icon) {
  const h = React.createElement
  const { useState, useRef, useEffect, useCallback } = React
  const lang = () => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
  const named = v => v?.name?.[lang()] || v?.name?.en || v?.id || ''

  function say(error, vendor) {
    const name = named(vendor), more = error.detail ? ' ' + error.detail : ''
    switch (error.code) {
      case 'signed-out': return t('Sign in to QuPai in QuPilot first.', '请先在 QuPilot 中登录 QuPai。')
      case 'unsupported': return t('This QuPai does not take hardware runs from a plugin yet.', '当前 QuPai 还未开放从插件发起真机执行。')
      case 'disabled': return t('Your organization has not enabled ' + name + '. Ask its administrator.', '你的组织未开通 ' + name + ' 算力，请联系组织管理员。')
      case 'denied': return t('QuPai refused this request. Check the access granted to your account.', 'QuPai 拒绝了这次请求，请检查账号的应用权限。')
      case 'credit': return t('This needs QuPai credit.', 'QuPai 余额不足。')
      case 'busy': return t('Too many requests. Try again shortly.', '请求过于频繁，请稍后再试。')
      case 'busy-thread': return t('The previous step is still running. Try again shortly.', '上一步还在进行，请稍后再试。')
      case 'key-needed': return t('Your ' + name + ' API key is needed.', '需要你的 ' + name + ' API Key。')
      case 'key-invalid': return t(name + ' did not accept this key. Check it and save it again.', name + ' 没有接受这个 Key，请检查后重新保存。')
      case 'vendor': return t('The devices of ' + name + ' cannot be read now. Try again later.', '暂时读不到 ' + name + ' 的设备列表，请稍后重试。')
      case 'clock': return t('This device’s clock is more than 5 minutes off. Set the time and save again.', '设备时钟与正确时间相差超过 5 分钟。请校准时间后再保存。')
      case 'source-failed': return t('QuPai could not repeat this simulation.', 'QuPai 没能重新运行这次模拟。') + more
      case 'differs': return t('QuPai’s simulation of this circuit gave other counts than the card, so nothing was prepared for hardware. Run the circuit again on this machine.',
        'QuPai 模拟这条线路得到的计数与卡片上的不一致，因此没有准备真机任务。请在本机重新运行这条线路。')
      case 'slow': return t('QuPai is taking too long to repeat this simulation. Try again later.', 'QuPai 重新运行这次模拟用时过长，请稍后重试。')
      case 'too-wide': return t('This QuPai does not compile circuits of more than 6 qubits from a plugin yet.', '当前 QuPai 还不支持从插件编译超过 6 个量子比特的线路。')
      case 'no-route': return t('Your organization cannot compile circuits of more than 6 qubits for ' + name + ' on QuPai yet. Ask its administrator.', '你的组织还不能在 QuPai 上为 ' + name + ' 编译超过 6 个量子比特的线路，请联系管理员。')
      case 'compile-slow': return t('QuPai is still compiling this circuit. Try again later.', 'QuPai 仍在编译这条线路，请稍后重试。')
      case 'preview-refused': return t('The circuit did not compile for this device.', '线路没能编译到这台设备。') + more
      case 'refused': return t('The request was not accepted.', '请求未被接受。') + more
      default: return t('QuPai cannot be reached now. Try again later.', '暂时无法连接 QuPai，请稍后重试。')
    }
  }

  function bars(view) {
    const sim = new Map(view.simulation?.rows ?? []), hard = new Map(view.hardware.rows)
    const simShots = view.simulation?.shots, hardShots = view.hardware.rows.reduce((n, [, c]) => n + c, 0)
    const states = [...new Set([...hard.keys(), ...sim.keys()])].map(state => ({
      state, sim: simShots ? (sim.get(state) ?? 0) / simShots : null, hard: hardShots ? (hard.get(state) ?? 0) / hardShots : 0,
    })).sort((a, b) => Math.max(b.sim ?? 0, b.hard) - Math.max(a.sim ?? 0, a.hard) || a.state.localeCompare(b.state))
    const shown = states.slice(0, 8), top = Math.max(...shown.map(s => Math.max(s.sim ?? 0, s.hard)), 1e-9)
    const bar = (kind, p) => h('div', { className: 'qs-hw-bar', 'data-kind': kind },
      h('b', null, h('i', { style: { width: Math.max(p > 0 ? 1 : 0, p / top * 100) + '%' } })), h('span', null, share(p)))
    return h(React.Fragment, null,
      h('div', { className: 'qs-hw-legend' },
        simShots && h('span', { 'data-kind': 'sim' }, t('Simulation', '模拟') + ' · ' + simShots.toLocaleString('en-US')),
        h('span', { 'data-kind': 'hard' }, (view.hardware.corrected ? t('Hardware (corrected)', '真机（已校正）') : t('Hardware', '真机'))
          + (view.hardware.shots ? ' · ' + view.hardware.shots.toLocaleString('en-US') : ''))),
      shown.map(s => h('div', { className: 'qs-hw-row', key: s.state },
        h('code', { title: s.state }, s.state), h('div', null, s.sim != null && bar('sim', s.sim), bar('hard', s.hard)))),
      states.length > shown.length && h('p', { className: 'qs-note' },
        t(states.length - shown.length + ' more outcomes. The figures use the full distribution.', '另有 ' + (states.length - shown.length) + ' 个测量态；指标使用完整分布计算。')))
  }

  return function useHardware(data, label, host) {
    const dialog = useRef()
    const work = useRef()
    const request = useRef()
    const [kept, setKept] = useState(() => data.run ? remembered(data.id) : {})
    const [stage, setStage] = useState(null)
    const [info, setInfo] = useState(null)
    const [chosen, setChosen] = useState(null)
    const [list, setList] = useState(null)
    const [target, setTarget] = useState('')
    const [shots, setShots] = useState(data.shots)
    const [secret, setSecret] = useState('')
    const [plan, setPlan] = useState(null)
    const [busy, setBusy] = useState('')
    const [problem, setProblem] = useState(null)
    const [view, setView] = useState(null)
    const vendor = info?.vendors.find(v => v.id === chosen) ?? (kept.vendor && { id: kept.provider, name: kept.vendor })
    const keep = useCallback(next => { setKept(next); remember(data.id, next) }, [data.id])
    useEffect(() => () => work.current?.abort(), [])

    // One step at a time. A step the user leaves (the dialog closes, another starts) is dropped, not awaited.
    const step = useCallback(async (label, fn) => {
      work.current?.abort()
      const op = new AbortController()
      work.current = op
      setBusy(label)
      setProblem(null)
      try { return await fn(op.signal) } catch (error) {
        if (!op.signal.aborted) setProblem(error instanceof Refused ? error : new Refused('unreachable'))
      } finally { if (!op.signal.aborted) setBusy('') }
    }, [])

    const readDevices = useCallback((provider, signal) => (async () => {
      for (let i = 0; i < 40; i++) {
        const got = await ask('devices', { provider }, signal)
        if (got.problem) throw new Refused(got.problem)
        if (!got.loading && got.devices) return got.devices
        await pause(1500, signal)
      }
      throw new Refused('vendor')
    })(), [])
    const fits = useCallback(d => d.online !== false && (d.connected ?? d.qubits ?? Infinity) >= (data.qubits ?? 1), [data.qubits])
    const toDevices = useCallback(provider => {
      setStage('device')
      setList(null)
      setPlan(null)
      return step('devices', async signal => {
        try {
          const found = await readDevices(provider, signal)
          setList(found)
          setTarget((found.find(d => d.online === true && fits(d)) ?? found.find(fits))?.target ?? '')
        } catch (error) {
          if (error?.code === 'key-needed' || error?.code === 'key-invalid') setStage('key')
          throw error
        }
      })
    }, [step, readDevices, fits])

    const open = () => {
      if (!dialog.current?.open) dialog.current?.showModal()
      setStage('vendors')
      setChosen(null)
      setSecret('')
      void step('overview', async signal => setInfo(await ask('overview', {}, signal)))
    }
    const close = () => { work.current?.abort(); setBusy(''); setSecret(''); setStage(null); dialog.current?.close() }
    const pick = v => {
      if (v.disabled) return
      setChosen(v.id)
      setProblem(null)
      if (v.configured) void toDevices(v.id)
      else setStage('key')
    }
    const saveKey = () => step('key', async signal => {
      let seal = info?.seal
      for (let attempt = 0; ; attempt++) {
        if (!seal) throw new Refused('unreachable')
        const sealed = await sealCredential(crypto.subtle, seal.key, { provider: chosen, tenant: seal.tenant, user: seal.user, secret: secret.trim() })
        try {
          const saved = await ask('save-key', { provider: chosen, sealed }, signal)
          setInfo(now => now && { ...now, vendors: now.vendors.map(v => v.id === chosen ? saved.vendor : v) })
          break
        } catch (error) {
          // QuPai changed its transport key since the page read it: seal to the new one, once.
          if (error?.code !== 'stale-key' || attempt) throw error
          const fresh = await ask('overview', {}, signal)
          setInfo(fresh)
          seal = fresh.seal
        }
      }
      setSecret('')
      void toDevices(chosen)
    })
    const compile = () => step('compile', async signal => {
      const title = t('Hardware run from QuPilot', '真机执行（QuPilot 插件）') + (data.label || data.circuit ? ' · ' + (data.label || data.circuit) : '')
      let source = kept.thread && kept.turn && kept.call ? kept : null
      for (let fresh = false; ; fresh = true) {
        if (!source || fresh) {
          const made = await ask('prepare', { provider: chosen, run: data.run, title, ...(source?.thread ? { thread: source.thread } : {}) }, signal)
          source = { thread: made.thread, turn: made.turn, call: made.call }
          keep({ ...kept, ...source })
        }
        try {
          let got = await ask('preview', { provider: chosen, thread: source.thread, turn: source.turn, call: source.call, target, shots }, signal)
          for (const until = Date.now() + 600000; got.compiling;) {
            setBusy('sandbox')
            if (Date.now() > until) throw new Refused('compile-slow')
            await pause(1500, signal)
            got = await ask('compiled', { thread: source.thread, job: got.compiling }, signal)
          }
          request.current = crypto.randomUUID()
          setPlan({ ...got, source })
          setStage('preview')
          return
        } catch (error) {
          // QuPai keeps a simulation for some days. One it no longer has is run again, once.
          if (fresh || error?.code !== 'refused') throw error
        }
      }
    })
    const confirm = () => step('execute', async signal => {
      try {
        const sent = await ask('execute', { provider: chosen, thread: plan.source.thread, turn: plan.source.turn, preview: plan.preview, request: request.current }, signal)
        keep({ ...plan.source, run: sent.run, provider: chosen, vendor: vendor.name, target: plan.target, shots: plan.shots, unstoppable: !!vendor.unstoppable })
        setView({ state: 'starting' })
        setStage(null)
        dialog.current?.close()
      } catch (error) {
        if (error?.code === 'key-needed') setStage('key')
        throw error
      }
    })

    // Follow the run while this card is on the page. QuPai follows it whether or not anyone looks.
    const run = kept.run
    useEffect(() => {
      if (!run) return
      const op = new AbortController()
      let timer, tries = 0
      async function read() {
        try {
          const got = await ask('status', { run }, op.signal)
          setView(got)
          if (!live.includes(got.state)) return
        } catch (error) {
          if (op.signal.aborted) return
          if (error?.code === 'signed-out' || error?.code === 'refused') { setView({ state: 'unknown', code: error.code }); return }
        }
        timer = setTimeout(read, ++tries < 40 ? 3000 : 10000)
      }
      void read()
      return () => { op.abort(); clearTimeout(timer) }
    }, [run])
    // As in QuPai, the end of a run wakes the conversation, with nothing for the user to press. The host follows
    // the run as a background job of this session and DSH tells the model when it ends, with a notice and not
    // with a message of the user's. Asking twice for one run is one job. A run that ended while the host was
    // not running is told when its conversation is next open; what was told is remembered with the run.
    const title = named(kept.vendor ? { name: kept.vendor } : vendor) + (kept.target ? ' · ' + kept.target : '')
    const session = host?.session
    const state = view?.state
    const out = live.includes(state), ended = !!state && !out && state !== 'unknown'
    useEffect(() => {
      if (!session || !kept.run || !kept.provider || kept.told || !(out || ended)) return
      const op = new AbortController()
      ask('follow', { session, run: kept.run, provider: kept.provider, lang: lang() }, op.signal).then(got => {
        if (ended && (got.following || got.told)) keep({ ...kept, told: true })
      }, () => {})
      return () => op.abort()
    }, [session, kept.run, kept.provider, kept.told, out, ended])
    const stopRun = () => step('stop', async signal => {
      await ask('stop', { job: view.job }, signal)
      setView(now => now && { ...now, stopping: true })
    })

    if (!data.run) return null
    const working = !!busy
    const active = !!run && (!view || live.includes(view.state))
    const button = h('button', { type: 'button', className: 'qs-run', onClick: open, disabled: active,
      title: active ? t('A hardware run of this result is under way', '这个结果的真机任务正在进行') : t('Run this circuit on a real quantum processor', '在真实量子处理器上执行这条线路') },
      h('svg', { viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', 'aria-hidden': true },
        h('path', { d: chip, stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' })),
      (run && !active ? t('Run again on hardware', '再次真机执行') : t('Run on hardware', '真机执行')) + (label ? ' · ' + label : ''))

    const alert = problem && h('p', { className: 'qs-hw-alert', role: 'alert' }, say(problem, vendor))
    const primary = (text, onClick, disabled) => h('button', { type: 'button', className: 'qs-btn qs-primary', onClick, disabled: working || disabled }, text)
    const plain = (text, onClick) => h('button', { type: 'button', className: 'qs-btn', onClick, disabled: working }, text)
    let body = null
    if (stage === 'vendors') {
      body = h(React.Fragment, null,
        h('p', null, t('The run uses your own account with the vendor. QuPai compiles the circuit, sends it and follows it.',
          '真机执行使用你自己在厂商的账号。QuPai 负责编译、提交和跟踪任务。')),
        !info && !problem && h('p', { role: 'status' }, t('Reading the vendors…', '正在读取厂商…')),
        info && !info.vendors.length && h('p', { role: 'status' }, t('No quantum hardware vendor is offered here.', '这里没有可用的真机厂商。')),
        info && h('div', { className: 'qs-hw-list' }, info.vendors.map(v => h('button', { type: 'button', key: v.id, disabled: !!v.disabled || working, onClick: () => pick(v) },
          h('strong', null, named(v)),
          h('span', null, v.disabled ? t('Not enabled for your organization', '你的组织未开通')
            : v.configured ? t('Key saved', 'Key 已保存') + (v.suffix ? ' · ****' + v.suffix : '') : t('Needs your API key', '需要填写 API Key'))))),
        alert)
    } else if (stage === 'key') {
      const name = named(vendor), secure = sealable(globalThis.crypto?.subtle)
      body = h(React.Fragment, null,
        h('strong', null, t('Your ' + name + ' API key is needed', '需要你的 ' + name + ' API Key')),
        h('p', null, t('A hardware run uses your own ' + name + ' account. If you have no key yet, register for one first, then enter it here. It is saved to your QuPai compute settings.',
          '真机执行使用你自己的 ' + name + ' 账号。还没有 Key 的话先注册一个，拿到后填在这里，会保存到 QuPai 的算力配置。')),
        vendor?.signup && h('p', null, h('a', { href: vendor.signup, target: '_blank', rel: 'noopener noreferrer' }, t('Get a key ↗', '注册 Key ↗'))),
        secure ? h('label', { className: 'qs-hw-field' }, 'API Key',
          h('input', { type: 'password', autoComplete: 'off', spellCheck: false, value: secret, disabled: working,
            onChange: e => setSecret(e.target.value), onKeyDown: e => { if (e.key === 'Enter' && secret.trim()) void saveKey() } }))
          : h('p', { className: 'qs-hw-alert', role: 'alert' }, t('This page is not on a secure connection, so the key cannot be encrypted here. Open it over HTTPS or on this computer.',
            '当前页面不是安全连接，无法在浏览器中加密密钥。请通过 HTTPS 或在本机打开后再保存。')),
        h('p', { className: 'qs-note' }, t('The key is encrypted in this browser before it is sent, stored encrypted by QuPai, and shown by its last 4 characters only. Saving does not check the key and sends no task.',
          '密钥在浏览器中加密后才发送，由 QuPai 加密存储，只显示末 4 位。保存不会验证密钥，也不会提交任何任务。')),
        alert,
        h('div', { className: 'qs-hw-actions' }, plain(t('Back', '返回'), () => { setProblem(null); setStage('vendors') }),
          secure && primary(busy === 'key' ? t('Saving…', '正在保存…') : t('Save', '保存'), saveKey, !secret.trim())))
    } else if (stage === 'device') {
      const device = list?.find(d => d.target === target)
      const valid = Number.isSafeInteger(shots) && shots > 0 && shots <= 1000000
      const label = d => d.target + (d.online === false ? ' · ' + t('offline', '离线') : '') + (d.qubits != null ? ' · ' + d.qubits + t(' qubits', ' 比特') : '')
        + (d.queue != null ? ' · ' + t('queue ', '排队 ') + d.queue : '')
      body = h(React.Fragment, null,
        h('div', { className: 'qs-hw-chosen' }, h('strong', null, named(vendor)),
          h('span', null, vendor?.suffix ? 'Key ****' + vendor.suffix : ''),
          h('button', { type: 'button', disabled: working, onClick: () => { setProblem(null); setStage('key') } }, t('Change key', '更换 Key'))),
        !list && !problem && h('p', { role: 'status' }, t('Reading the devices with your key…', '正在用你的 Key 读取设备…')),
        list && !list.length && h('p', { role: 'status' }, t('No hardware device was returned.', '未返回可用的真机设备。')),
        list?.length > 0 && h(React.Fragment, null,
          h('label', { className: 'qs-hw-field' }, t('Quantum device', '量子设备'),
            h('select', { value: target, disabled: working, onChange: e => { setTarget(e.target.value); setProblem(null) } },
              !target && h('option', { value: '' }, t('Choose a device', '选择设备')),
              list.map(d => h('option', { key: d.target, value: d.target, disabled: !fits(d) }, label(d))))),
          h('label', { className: 'qs-hw-field' }, t('Shots on hardware', '真机采样次数'),
            h('input', { type: 'number', min: 1, step: 1, value: Number.isNaN(shots) ? '' : shots, disabled: working,
              onChange: e => setShots(e.target.value === '' ? NaN : Number(e.target.value)) })),
          device?.queue != null && h('p', { className: 'qs-note' }, t(device.queue + ' tasks were queued when the device list was last read.', '上次读取设备列表时有 ' + device.queue + ' 个任务在排队。')),
          vendor?.block && h('p', { className: 'qs-note' }, t('Runs in whole blocks of ' + vendor.block + ' shots.', '按每 ' + vendor.block + ' 次采样一块执行。')),
          vendor?.corrected && h('p', { className: 'qs-note' }, t('Returns readout-corrected probabilities only.', '只返回读出校正后的概率。')),
          vendor?.unstoppable && h('p', { className: 'qs-note' }, t('A task cannot be cancelled once it is sent.', '任务发出后不能取消。'))),
        busy === 'sandbox' && h('p', { className: 'qs-note', role: 'status' }, t('This circuit has more than 6 qubits, so QuPai compiles it for this device in a sandbox. That can take a minute or two. Nothing is sent to hardware.',
          '这条线路超过 6 个量子比特，QuPai 正在沙箱中为该设备编译，可能需要一两分钟。目前不会向真机提交任何内容。')),
        alert,
        h('div', { className: 'qs-hw-actions' }, plain(t('Back', '返回'), () => { setProblem(null); setStage('vendors') }),
          primary(busy === 'sandbox' ? t('Compiling in the sandbox…', '正在沙箱中编译…') : busy === 'compile' ? t('Checking and compiling…', '正在校验与编译…') : t('Preview compilation', '预览编译'), compile, !target || !valid || !list?.length)))
    } else if (stage === 'preview' && plan) {
      const row = (k, v) => h('div', null, h('dt', null, k), h('dd', null, v))
      body = h(React.Fragment, null,
        h('strong', null, t('Confirm this hardware run', '确认此次真机执行')),
        h('dl', null,
          row(t('Vendor', '厂商'), named(vendor)), row(t('Device', '量子设备'), plan.target),
          row(t('Shots', '采样次数'), plan.shots.toLocaleString('en-US')),
          plan.qids && row(t('Physical qubits', '使用的物理比特'), plan.qids.join(', ')),
          plan.swaps != null && row(t('Inserted SWAP gates', '插入的 SWAP 门'), plan.swaps)),
        plan.layout && h('p', { className: 'qs-note' }, plan.layout),
        plan.readout && h('p', { className: 'qs-note' }, plan.readout),
        plan.paid && h('p', { className: 'qs-hw-alert' }, t('This is a paid machine: ' + named(vendor) + ' charges the task to your own account there, at its own price.',
          '这是付费机器：任务由 ' + named(vendor) + ' 记入你自己在该厂商的账户，价格以厂商为准。')),
        h('p', null, t('Once you confirm, one task is sent to this device with the circuit, shots and layout above, on your own ' + named(vendor) + ' account. Nothing has been sent yet.',
          '确认后，将按上述线路、设备、采样次数和编译布局提交一次真机任务，使用你自己的 ' + named(vendor) + ' 账号。目前尚未提交任何内容。')),
        alert,
        h('div', { className: 'qs-hw-actions' }, plain(t('Change', '修改选择'), () => { setProblem(null); setStage('device') }),
          primary(busy === 'execute' ? t('Sending…', '正在提交…') : t('Run on hardware', '在真机执行'), confirm)))
    }

    let panel = null
    if (run) {
      const heading = t('Hardware run', '真机执行') + ' · ' + title
      const said = !view ? t('Reading the run…', '正在读取任务…')
        : state === 'starting' ? t('Sending to the vendor…', '正在提交到厂商…')
        : state === 'submitted' || state === 'running' ? (view.stopping ? t('Stopping…', '正在停止…')
          : view.phase === 'running' || (state === 'running' && view.phase !== 'queued') ? t('Running on the device', '运行中')
          : view.position ? t('Queued, position ' + view.position, '排队中，第 ' + view.position + ' 位') : t('Queued', '排队中'))
        : state === 'succeeded' ? t('Done', '完成') : state === 'failed' ? t('Failed', '失败') : state === 'cancelled' ? t('Cancelled', '已取消')
        : state === 'lost' ? t('Lost: QuPai can no longer read this task', '已丢失：QuPai 读不到这个任务了')
        : view.code === 'signed-out' ? t('Sign in to QuPai in QuPilot to see this run.', '请在 QuPilot 中登录 QuPai 后查看这个任务。')
        : t('This run can no longer be read.', '这个任务已无法读取。')
      panel = h('div', { className: 'qs-hw-panel', 'data-state': state || 'reading' },
        h('div', { className: 'qs-hw-top' }, h('strong', null, heading), h('span', { role: 'status', 'aria-live': 'polite' }, said),
          view?.job && live.includes(state) && !view.stopping && !kept.unstoppable && h('button', { type: 'button', className: 'qs-btn', disabled: working, onClick: stopRun }, t('Stop', '停止'))),
        live.includes(state) && h('p', { className: 'qs-note' }, t('QuPai follows this task. You can leave this page: the result shows here when you come back.',
          'QuPai 会一直跟踪这个任务。可以离开这个页面，回来后结果会显示在这里。')),
        view?.error && h('p', { className: 'qs-hw-alert' }, view.error),
        problem && !stage && h('p', { className: 'qs-hw-alert', role: 'alert' }, say(problem, vendor)),
        view?.comparison && h('dl', { className: 'qs-hw-metrics' },
          h('div', null, h('dt', null, t('Total variation distance', '总变差距离')), h('dd', null, view.comparison.tvd.toFixed(4))),
          h('div', null, h('dt', null, t('Classical fidelity', '经典分布保真度')), h('dd', null, view.comparison.fidelity.toFixed(4)))),
        view?.hardware && bars(view),
        view?.hardware && h('p', { className: 'qs-note' }, t('These figures compare distributions of measurement outcomes. They are not a quantum state fidelity.',
          '这些指标比较测量结果的概率分布，不代表量子态保真度。')
          + (view.hardware.partial ? t(' Only part of the hardware outcomes is listed.', ' 仅展示部分真机测量态。') : '')))
    }

    const heading = t('Run on hardware', '真机执行')
    return {
      button, panel,
      dialog: h('dialog', { className: 'qs-hw', ref: dialog, 'aria-label': heading, 'aria-busy': working, onClose: () => { work.current?.abort(); setBusy(''); setSecret(''); setStage(null) } },
        h('div', { className: 'qs-hw-head' }, h('span', null, heading), icon('close', t('Close', '关闭'), close)),
        h('div', { className: 'qs-hw-body' }, body)),
    }
  }
}
