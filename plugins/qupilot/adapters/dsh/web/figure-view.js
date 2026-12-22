import { figureEvents } from './figures.js'
import { distribution, tableText } from '../../../shared/distribution.js'
import { chipAge, chipDates, chipPercent, chipQueue, chipState, chipTable } from '../../../shared/chip-text.js'
import { dotGrid, isMistake, ofHundred, versusWords } from '../../../shared/versus.js'
import { hardwareRuns } from './hardware-view.js'

const icons = {
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  check: 'M4 12l5 5L20 6',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  expand: 'M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5',
  close: 'M5 5l14 14M5 19 19 5',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
}

function save(name, value, type) {
  const url = URL.createObjectURL(value instanceof Blob ? value : new Blob([value], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

async function savePNG(name, svg) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    if (!(image.width > 0 && image.height > 0)) throw new Error('image size')
    const canvas = document.createElement('canvas')
    const scale = Math.min(2, 4096 / image.width, 4096 / image.height)
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const c = canvas.getContext('2d')
    c.fillStyle = 'white'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.drawImage(image, 0, 0, canvas.width, canvas.height)
    const file = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!file) throw new Error('PNG')
    save(name, file)
  } finally { URL.revokeObjectURL(url) }
}

const svgType = 'image/svg+xml;charset=utf-8'
const mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const docNames = { source: 'source.py', qasm: 'circuit.qasm', qsal: 'circuit.qsal.json' }
const windowSize = 12
const format = n => n.toLocaleString('en-US')
const percent = n => n > 0 && n < .0001 ? (n * 100).toPrecision(2) + '%' : (n * 100).toFixed(2) + '%'
const tickText = (n, prob) => {
  if (!prob && Number.isInteger(n)) return format(n)
  return Number((prob ? n * 100 : n).toPrecision(4)).toString() + (prob ? '%' : '')
}

// One list slot, grouped by native turn identity. No network clients or model
// access are used by the presentation layer, including for saved history.
export function registerFigures(ctx, React, css) {
  const h = React.createElement
  const { useState, useRef, useMemo, useEffect } = React
  const t = (en, cn) => (document.documentElement.lang || navigator.language || '').toLowerCase().startsWith('zh') ? cn : en

  function action(icon, title, onClick, props = {}) {
    return h('button', { type: 'button', className: 'qs-icon', title, 'aria-label': title, onClick, ...props },
      h('svg', { viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', 'aria-hidden': true },
        h('path', { d: icons[icon], stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' })))
  }

  const useHardware = hardwareRuns(React, t, action)

  function Copy({ text }) {
    const [flag, setFlag] = useState('')
    useEffect(() => {
      if (!flag) return
      const timer = setTimeout(() => setFlag(''), 1800)
      return () => clearTimeout(timer)
    }, [flag])
    const copy = async () => {
      try { await navigator.clipboard.writeText(text); setFlag('ok') }
      catch { setFlag('error') }
    }
    return h(React.Fragment, null, flag === 'error' && h('span', { role: 'status' }, t('Copy failed', '复制失败')),
      action(flag === 'ok' ? 'check' : 'copy', flag === 'ok' ? t('Copied', '已复制') : t('Copy', '复制'), copy))
  }

  function Download({ items }) {
    const [open, setOpen] = useState(false)
    const [problem, setProblem] = useState(false)
    const box = useRef()
    useEffect(() => {
      if (!open) return
      function outside(e) { if (!box.current?.contains(e.target)) setOpen(false) }
      document.addEventListener('pointerdown', outside)
      return () => document.removeEventListener('pointerdown', outside)
    }, [open])
    return h('div', { ref: box, className: 'qs-download', onKeyDown(e) {
      if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); box.current?.querySelector('button')?.focus() }
    }, onBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) } },
    action('save', t('Download', '下载'), () => { setProblem(false); setOpen(!open) }, { 'aria-expanded': open }),
    open && h('div', { className: 'qs-menu' }, items.map(([title, fn]) => h('button', {
      type: 'button', key: title, onClick: async () => {
        try { await fn(); setOpen(false) } catch { setProblem(true) }
      },
    }, title)), problem && h('span', { role: 'status' }, t('Export failed', '导出失败'))))
  }

  function switcher(label, options, value, onChange) {
    return h('div', { className: 'qs-switch', role: 'group', 'aria-label': label },
      options.map(([key, text]) => h('button', { type: 'button', key, 'aria-pressed': value === key,
        onClick: () => onChange(key) }, text)))
  }

  function Circuit({ data }) {
    const files = data.files
    const [view, setView] = useState('svg')
    const [zoom, setZoom] = useState(false)
    const [failed, setFailed] = useState(false)
    const dialog = useRef()
    const url = useMemo(() => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(files.svg), [files])
    const title = t('Quantum circuit', '量子线路')
    const types = [['svg', t('Diagram', '线路图')], ['source', t('Source', '源码')], ['qasm', 'QASM'], ['qsal', 'QSAL']]
      .filter(([key]) => files[key])
    const open = () => { setZoom(false); dialog.current?.showModal() }
    const downloads = [
      ['SVG', () => save('circuit.svg', files.svg, svgType)],
      ['PNG', () => savePNG('circuit.png', files.svg)],
      ...types.slice(1).map(([key]) => [docNames[key], () => save(docNames[key], files[key], 'text/plain;charset=utf-8')]),
    ]
    return h('figure', { className: 'qs-card', 'data-kind': 'circuit', 'aria-label': title },
      h('figcaption', { className: 'qs-head' },
        h('span', { className: 'qs-title' }, title),
        types.length > 1 && switcher(t('Circuit views', '线路视图'), types, view, setView),
        h('div', { className: 'qs-actions' },
          view === 'svg' ? action('expand', t('Enlarge circuit', '放大线路图'), open) : h(Copy, { text: files[view], key: view }),
          h(Download, { items: downloads }))),
      view === 'svg'
        ? failed ? h('p', { className: 'qs-note', role: 'status' }, t('Preview unavailable. Download the SVG.', '无法预览，请下载 SVG。'))
          : h('button', { type: 'button', className: 'qs-paper', onClick: open, 'aria-label': t('Open full circuit', '查看完整线路图') },
            h('img', { src: url, alt: title, onError: () => setFailed(true) }))
        : h('pre', { className: 'qs-code', tabIndex: 0 }, h('code', null, files[view])),
      h('dialog', { className: 'qs-dialog', ref: dialog, 'aria-label': title,
        onClick: e => { if (e.target === dialog.current) dialog.current.close() } },
        h('div', { className: 'qs-head' }, h('span', { className: 'qs-title' }, title),
          h(Download, { items: downloads.slice(0,2) }),
          action('close', t('Close', '关闭'), () => dialog.current.close())),
        h('div', { className: 'qs-large' },
          h('button', { type: 'button', onClick: () => setZoom(!zoom), 'aria-pressed': zoom,
            'aria-label': zoom ? t('Fit', '适应窗口') : t('Zoom in', '放大') },
            h('img', { src: url, alt: title })))))
  }

  function chartExport(svg, heading, facts) {
    const clone = svg.cloneNode(true)
    const plotWidth = svg.viewBox.baseVal.width
    const width = Math.max(340, plotWidth + 32)
    const measure = document.createElement('canvas').getContext('2d')
    function wrap(text, font) {
      measure.font = font
      const lines = []
      let line = ''
      for (const part of text.split(/(\s+|[一-鿿])/u).filter(Boolean)) {
        if (measure.measureText(line + part).width > width - 36 && line.trim()) {
          lines.push(line.trim())
          line = ''
        }
        for (const c of part) {
          if (measure.measureText(line + c).width > width - 36) { lines.push(line.trim()); line = '' }
          line += c
        }
      }
      if (line.trim()) lines.push(line.trim())
      return lines
    }
    const titles = wrap(heading, '600 14px Arial, sans-serif')
    const subtitles = wrap(facts, '11px Arial, sans-serif')
    const top = 21 + titles.length * 20 + subtitles.length * 17
    const height = svg.viewBox.baseVal.height + top + 12
    const node = (name, attrs, text) => {
      const item = document.createElementNS('http://www.w3.org/2000/svg', name)
      for (const [key,value] of Object.entries(attrs)) item.setAttribute(key, value)
      if (text) item.textContent = text
      return item
    }
    const file = node('svg', { width, height, viewBox: '0 0 ' + width + ' ' + height, 'font-family': 'Arial, sans-serif' })
    file.append(node('rect', { width, height, fill: '#ffffff' }))
    titles.forEach((text, i) => file.append(node('text', { x: 16, y: 24 + i * 20,
      fill: '#1f2937', 'font-weight': 600, 'font-size': 14 }, text)))
    subtitles.forEach((text, i) => file.append(node('text', { x: 16, y: 24 + titles.length * 20 + i * 17,
      fill: '#566174', 'font-size': 11 }, text)))
    clone.setAttribute('x', String((width - plotWidth) / 2))
    clone.setAttribute('y', String(top))
    clone.setAttribute('width', String(plotWidth))
    clone.setAttribute('height', String(svg.viewBox.baseVal.height))
    for (const part of [clone, ...clone.querySelectorAll('*')]) {
      part.removeAttribute('tabindex')
      part.removeAttribute('class')
      part.removeAttribute('style')
      for (const name of ['stroke','fill']) {
        const v = part.getAttribute(name)
        if (v?.startsWith('var(')) part.setAttribute(name, v.match(/#[0-9a-f]{6}/i)?.[0] ?? '#253043')
      }
    }
    file.append(clone)
    return new XMLSerializer().serializeToString(file)
  }

  // A hundred dots for a perfect computer and a hundred for the chip. A wrong run is a red ring, so it differs in shape too.
  function Versus({ v, chip }) {
    const words = versusWords(v, t)
    const side = (name, under, share, said) => h('div', { className: 'qs-side' },
      h('svg', { viewBox: '0 0 120 120', role: 'img', 'aria-label': name + ' · ' + said }, dotGrid(share).map(dot => dot.right
        ? h('circle', { key: dot.x + ' ' + dot.y, cx: dot.x, cy: dot.y, r: 4.4, className: 'qs-right' })
        : h('circle', { key: dot.x + ' ' + dot.y, cx: dot.x, cy: dot.y, r: 3.5, className: 'qs-wrong' }))),
      h('div', null, h('span', null, name), h('b', null, share + '%'), h('span', null, said), h('small', null, under)))
    return h('div', { className: 'qs-versus' },
      h('div', { className: 'qs-sides' },
        side(t('Perfect computer', '完美计算机'), t('Simulated without noise', '无噪声模拟'), ofHundred(v.perfect, v.total), words.perfect),
        side(t('Real chip, emulated', '真实芯片（仿真）'), chip.name + (chip.changed ? t(' · not as calibrated', ' · 非校准状态') : ''), ofHundred(v.right, v.shots), words.chip)),
      h('p', { className: 'qs-note' }, t('One dot is 1 in 100 runs. ', '一个点代表百分之一的运行次数。') + words.meaning))
  }

  function Counts({ data, number }) {
    const [prob, setProb] = useState(false)
    const [log, setLog] = useState(false)
    const [errors, setErrors] = useState(false)
    const [offset, setOffset] = useState(0)
    const [selected, setSelected] = useState(null)
    const [width, setWidth] = useState(550)
    const box = useRef()
    const svg = useRef()
    useEffect(() => {
      const observer = new ResizeObserver(entries => {
        const size = Math.floor(entries[0].contentRect.width)
        if (size > 0) setWidth(Math.max(218, size))
      })
      observer.observe(box.current)
      return () => observer.disconnect()
    }, [])
    const axis = useMemo(() => distribution(data, prob, log, errors), [data, prob, log, errors])
    const rows = data.rows.slice(offset, offset + windowSize)
    const compact = width < 415
    const title = data.label || data.circuit || t('Sampling ', '采样 ') + number
    const kind = t('Measurement distribution', '测量分布')
    const name = 'sampling-' + number
    const chip = data.chip
    const facts = [
      data.local ? t('Local run', '本机运行') + (data.local.version ? ' · QuSpect ' + data.local.version : '') : null,
      chip ? t('Emulated chip · ', '芯片仿真 · ') + chip.name
        : data.noisy ? t('Noisy simulation', '含噪模拟') + (data.method ? ' · ' + data.method : '')
          : data.local ? null : t('Ideal simulation','理想模拟'),
      chip?.day ? t('Calibrated ', '校准于 ') + chip.day : null,
      chip?.changed ? t('Not as calibrated', '非校准状态')
        + (chip.scale !== 1 ? t(' · noise ×', ' · 噪声 ×') + chip.scale : '')
        + chip.overrides.map(([key, n]) => ' · ' + key + ' ' + n).join('') : null,
      chip?.fidelity != null ? t('Estimated fidelity ', '估计保真度 ') + percent(chip.fidelity) : null,
      data.circuit && !title.toLowerCase().includes(data.circuit.toLowerCase()) ? data.circuit : null,
      data.qubits != null ? data.qubits + t(' qubits', ' 个量子比特') : null,
      format(data.shots) + t(' shots', ' 次采样'),
      data.seed != null ? t('Seed ', '随机种子 ') + data.seed : null,
    ].filter(Boolean)
    const size = rows.length
    const height = 29 + 32 * size + 3
    const right = compact ? 70 : 142
    const left = Math.min(16 + rows[0][0].length * 7.35, Math.max(37, width * .28))
    const span = width - left - right
    const at = fraction => left + span * fraction
    const ink = 'var(--qs-ink,#222b39)'
    const muted = 'var(--qs-dim,#566174)'
    const line = 'var(--qs-line,#dfe4eb)'
    const note = prob ? t('Probability', '概率') : t('Counts', '计数')
    const hint = t('Binomial standard deviation of the sample, ±1σ', '二项采样的一个标准差，±1σ')
    const viewTitle = note + (log ? t(' · log', ' · 对数') : '') + (errors ? ' · ±1σ' : '')
    const range = (offset + 1) + '–' + (offset + size) + ' / ' + data.rows.length
    const windowed = data.rows.length > windowSize
    const asSvg = () => chartExport(svg.current, title, viewTitle + '  ·  ' + facts.join('  ·  ') + (windowed ? '  ·  ' + range : ''))
    const describe = ([state, n]) => state + '  ·  ' + format(n) + t(' counts', ' 次') + '  ·  ' + percent(n / data.shots)
      + (errors ? '  ·  ±' + (prob ? percent(axis.bar(n).sigma) : axis.bar(n).sigma.toFixed(2)) + ' (1σ)' : '')
    const downloads = [
      ['SVG' + (windowed ? ' · ' + range : ''), () => save(name + '.svg', asSvg(), svgType)],
      ['PNG' + (windowed ? ' · ' + range : ''), () => savePNG(name + '.png', asSvg())],
      ['CSV' + (windowed ? t(' · All', ' · 全部') : ''), () => save(name + '.csv', tableText(data,','), 'text/csv;charset=utf-8')],
    ]
    function page(delta) { setOffset(offset + delta * windowSize); setSelected(null) }
    let previous = -Infinity
    const ticks = axis.ticks.filter(([,p],i,list) => {
      if (i === 0 || i === list.length - 1) { previous = p; return true }
      const min = (prob ? 48 : 39) / span
      if (p - previous < min || 1 - p < min) return false
      previous = p
      return true
    })
    function row([state, n], i) {
      const { ratio, low, high, sigma } = axis.bar(n)
      const y = 41 + i * 32
      const max = Math.floor((left - 7) / 7.4)
      const label = state.length > max ? '…' + state.slice(1 - max) : state
      const readable = describe([state, n])
      const active = selected === i
      return h('g', { key: state, className: 'qs-bar', tabIndex: 0, role: 'img', 'aria-label': readable,
        'data-state': state, onMouseEnter: () => setSelected(i), onClick: () => setSelected(i),
        onFocus: () => setSelected(i), onBlur: () => setSelected(null),
        onKeyDown(e) {
          const next = { ArrowUp: i-1, ArrowDown: i+1, Home: 0, End: size-1 }[e.key]
          if (Number.isInteger(next)) {
            e.preventDefault()
            svg.current.querySelectorAll('[data-state]')[Math.max(0, Math.min(next, size-1))].focus()
          }
        } },
        h('title', null, readable),
        h('rect', { x: 0, y: y - 15, width, height: 30, rx: 4, fill: 'transparent' }),
        h('text', { x: left - 9, y: y+4, textAnchor: 'end', fill: ink, fontFamily: mono }, label),
        n > 0 && h('rect', { x: left, y: y-7, width: Math.max(1, span*ratio), height: 14, rx: 2,
          fill: isMistake(data.versus, state) ? '#d64545' : '#1683ff', opacity: active ? 1 : .91 }),
        errors && sigma > 0 && h('path', { stroke: ink, strokeWidth: 1.5, fill: 'none',
          d: 'M'+at(low)+' '+y+'H'+at(high)+'M'+at(low)+' '+(y-4)+'v8M'+at(high)+' '+(y-4)+'v8' }),
        h('text', { x: width - (compact ? 3 : 72), y: y+4, textAnchor: 'end', fill: ink, fontWeight: 550 },
          prob ? percent(n / data.shots) : format(n)),
        !compact && h('text', { x: width - 3, y: y+4, textAnchor: 'end', fill: muted },
          prob ? format(n) : percent(n / data.shots)))
    }
    return h('figure', { className: 'qs-card', 'data-kind': 'counts', 'aria-label': kind + ' ' + title },
      h('figcaption', { className: 'qs-head' },
        h('span', { className: 'qs-kind' }, kind),
        h('span', { className: 'qs-title', title }, title),
        h('div', { className: 'qs-actions' }, h(Copy, { text: tableText(data, '\t') }), h(Download, { items: downloads }))),
      h('div', { className: 'qs-facts' }, facts.map((v,i) => h('span', { key: i }, v))),
      data.versus && h(Versus, { v: data.versus, chip }),
      h('div', { className: 'qs-panel' },
        h('div', { className: 'qs-options' },
          switcher(t('Quantity', '显示方式'), [[false,t('Counts','计数')],[true,t('Probability','概率')]], prob, setProb),
          switcher(t('Scale', '坐标尺度'), [[false,t('Linear', '线性')],[true,t('Log','对数')]], log, setLog),
          h('label', { title: hint }, h('input', { type: 'checkbox', checked: errors, onChange: e => setErrors(e.target.checked) }),
            t('Error bars', '误差棒'), ' ±1σ')),
        h('div', { ref: box, className: 'qs-plot' },
          h('svg', { ref: svg, width: '100%', viewBox: '0 0 '+width+' '+height, fontSize: 12,
            role: 'group', 'aria-label': viewTitle, onMouseLeave: () => setSelected(null) },
            ticks.map(([v,x], i) => h('g', { key: i },
              h('line', { x1:at(x), x2:at(x), y1:22, y2:height-3, stroke:line, strokeDasharray: i ? '3 3' : null }),
              h('text', { x:at(x), y:14, textAnchor: i===0 ? 'start' : i===ticks.length-1 ? 'end' : 'middle',
                fill:muted, fontSize:11 }, tickText(v,prob)))),
            h('text', { x:width-(compact?3:72), y:14, textAnchor:'end', fill:muted, fontSize:11 }, note),
            !compact && h('text', { x:width-3, y:14, textAnchor:'end', fill:muted, fontSize:11 },
              prob ? t('Counts','计数') : t('Probability','概率')),
            rows.map(row))),
        (windowed || compact || errors || rows[0][0].length > 8) && h('div', { className: 'qs-readout' },
          h('span', { role: 'status', 'aria-live': 'polite' }, rows[selected] ? describe(rows[selected]) :
            errors ? hint : t('Select an outcome for details', '选择测量结果查看详情')),
          windowed && h('div', { className:'qs-actions' },
            action('previous', t('Previous', '上一页'), () => page(-1), { disabled: offset===0 }),
            h('span', null, range),
            action('next', t('Next','下一页'), () => page(1), { disabled: offset+size >= data.rows.length }))),
        data.partial && h('div', { role: 'status', className: 'qs-note' },
          t('Partial results. Displayed shots ', '结果已截断，已列出的采样次数为 ') + format(data.total) + ' / ' + format(data.shots))),
      data.parameters.length > 0 && h('details', { className: 'qs-params' },
        h('summary', null, t('Run parameters', '运行参数')),
        h('dl', null, data.parameters.map(([k,v]) => h(React.Fragment, { key:k }, h('dt',null,k), h('dd',null,v))))))
  }

  // The vendors' chips: as they are now, or ranked for one circuit by the fidelity this machine estimated.
  // One table for both, so the figures can be read, copied and compared without a second chart.
  function Chips({ data }) {
    const { rows, ranked } = data
    const kind = ranked ? t('Best chip', '最合适的芯片') : t('Real chips', '真机芯片')
    const title = ranked ? data.circuit || t('Ranking', '排序') : t('Now', '当前状态')
    const read = rows.map(row => row.read).filter(Boolean).sort()[0]
    const facts = [
      ranked ? t('Local run', '本机运行') + (data.version ? ' · QuSpect ' + data.version : '') : null,
      ranked && data.qubits != null ? data.qubits + t(' qubits', ' 个量子比特') : null,
      !ranked ? rows.filter(row => row.online === true).length + ' / ' + rows.length + t(' online', ' 在线') : null,
      read ? t('Chips read ', '芯片读取于 ') + new Date(read).toLocaleString(t('en-US', 'zh-CN'), { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : null,
    ].filter(Boolean)
    const assumed = ranked && rows.some(row => row.assumed)
    const columns = [
      ...(ranked ? [[t('Estimated fidelity', '估计保真度'), 'fidelity'], [t('CZ gates', 'CZ 门'), 'gates']] : []),
      [t('State', '状态'), 'state'],
      ...(ranked ? [] : [[t('Qubits', '量子比特'), 'qubits']]),
      [t('Queue', '排队'), 'queue'],
      ...(ranked ? [[t('Calibrated', '校准日期'), 'day']] : []),
    ]
    const cell = (row, name) => {
      if (name === 'fidelity') return h('div', { className: 'qs-meter', title: t('On qubits ', '所用量子比特 ') + row.placed.join(', ') },
        h('div', null, h('i', { style: { width: 100 * row.fidelity + '%' } })), h('b', null, chipPercent(row.fidelity) + (row.assumed ? ' *' : '') + (row.old ? ' ⚠' : '')))
      if (name === 'state') return h('span', { className: 'qs-state', 'data-online': String(row.online) }, chipState(row, t))
      if (name === 'queue') return chipQueue(row, t)
      if (name === 'qubits') return row.qubits ?? '–'
      if (name === 'day') return row.day ? h(React.Fragment, null, row.day, h('small', null, chipAge(row, t))) : t('Not given', '未提供')
      return row[name] ?? '–'
    }
    return h('figure', { className: 'qs-card', 'data-kind': 'chips', 'aria-label': kind + ' ' + title },
      h('figcaption', { className: 'qs-head' },
        h('span', { className: 'qs-kind' }, kind),
        h('span', { className: 'qs-title', title }, title),
        h('div', { className: 'qs-actions' }, h(Copy, { text: chipTable(data, '\t') }),
          h(Download, { items: [['CSV', () => save(ranked ? 'chip-ranking.csv' : 'chips.csv', chipTable(data, ','), 'text/csv;charset=utf-8')]] }))),
      h('div', { className: 'qs-facts' }, facts.map((v, i) => h('span', { key: i }, v))),
      h('div', { className: 'qs-panel' },
        h('div', { className: 'qs-scroll', tabIndex: rows.length > 10 ? 0 : undefined }, h('table', { className: 'qs-chips' },
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, t('Chip', '芯片')), columns.map(([text, name]) => h('th', { key: name, scope: 'col', 'data-col': name }, text)))),
          h('tbody', null, rows.map(row => h('tr', { key: row.chip, 'data-online': String(row.online), 'data-old': row.old ? 'true' : undefined },
            h('th', { scope: 'row' }, ...row.target.split(/(?<=[-_])/).flatMap(part => [part, h('wbr')]), h('small', null, t(row.vendor.en, row.vendor.zh))),
            columns.map(([, name]) => h('td', { key: name, 'data-col': name }, cell(row, name)))))))),
        ranked && h('p', { className: 'qs-note' }, t('Estimated from the published gate and readout fidelities. Decay while a qubit waits is not counted.',
          '按厂商公布的门保真度和读出保真度估计，不含等待期间的退相干。')
          + (assumed ? t(' * A missing figure took the chip’s median.', ' * 缺少的数据用该芯片的中位数代替。') : '')),
        ranked && chipDates(rows, t).map(text => h('p', { key: text, className: 'qs-note' }, text)),
        ranked && data.left.map(item => h('p', { key: item.chip, className: 'qs-note' }, t('Not ranked: ', '未排序：') + item.chip + ' · ' + item.reason))))
  }

  function Figures({ node }) {
    const all = node.data
    if (!all?.length) return null
    let run = 0
    return h('section', { className: 'qs-figures', 'aria-label': t('QuSpect results', 'QuSpect 结果') },
      h('style', null, css),
      all.map(data => data.kind === 'circuit' ? h(Circuit, { key:data.id, data }) : data.kind === 'chips' ? h(Chips, { key:data.id, data }) :
        h(Counts, { key:data.id, data, number: ++run })))
  }

  // Under the answer of a finished turn, where DSH keeps a turn's own actions: one Run on hardware button for
  // each sampling of that turn that can run on a processor, with the run's progress and result below it.
  function HardwareRun({ data, label, host }) {
    const hardware = useHardware(data, label, host)
    return hardware && h('div', { className: 'qs-tail-run' }, hardware.button, hardware.panel, hardware.dialog)
  }

  function HardwareTail({ turn, useChat, sessionId }) {
    const number = typeof turn === 'number' ? turn : turn?.turn
    const host = useMemo(() => ({ session: sessionId }), [sessionId])
    const figures = useChat(snapshot => {
      for (const key of snapshot.locations.getTurn(number)) {
        const node = snapshot.nodes.get(key)
        if (node?.kind === figureEvents.kind) return node.data
      }
    })
    let count = 0
    const runs = (figures ?? []).flatMap(data => data.kind !== 'counts' ? [] : [{ data, number: ++count }]).filter(item => item.data.run)
    if (!runs.length) return null
    return h('section', { className: 'qs-figures qs-tail', 'aria-label': t('Run on hardware', '真机执行') },
      h('style', null, css),
      runs.map(({ data, number }) => h(HardwareRun, { key: data.id, data, host,
        label: runs.length > 1 ? data.label || data.circuit || t('Sampling ', '采样 ') + number : '' })))
  }

  ctx.uiConversation.events.register(figureEvents)
  ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
    name: 'conversation.chat.turnTail', id: '@quspect/qupilot/hardware',
  }, HardwareTail))
  ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
    name: 'conversation.chat.node', key: figureEvents.kind,
  }, Figures))
}
