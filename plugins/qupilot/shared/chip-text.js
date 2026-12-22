// How a chip's state is said, and its table. The DSH card and the offline page both use these; `t` picks the language.
export const chipState = (row, t) => row.online === true ? t('Online', '在线') : row.online === false ? t('Offline', '离线') : t('Unknown', '未知')

const duration = (seconds, t) => seconds < 60 ? t('under 1 min', '不到 1 分钟')
  : seconds < 5400 ? Math.round(seconds / 60) + t(' min', ' 分钟') : Math.round(seconds / 3600) + t(' h', ' 小时')
export function chipQueue(row, t) {
  const wait = row.wait > 0 ? duration(row.wait, t) : null
  if (row.queue == null) return row.wait === 0 ? t('Free', '空闲') : wait ? '≈ ' + wait : '–'
  return row.queue.toLocaleString('en-US') + (wait ? ' · ≈ ' + wait : '')
}

export const chipPercent = n => (n * 100).toFixed(1) + '%'

export function chipTable(data, separator) {
  const cell = v => {
    const text = v == null ? '' : String(v)
    return separator === ',' && /[",\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text
  }
  const columns = [['chip', r => r.chip], ['online', r => r.online],
    ...(data.ranked ? [['estimated_fidelity', r => r.fidelity], ['two_qubit_gates', r => r.gates], ['physical_qubits', r => r.placed.join(' ')]]
      : [['qubits', r => r.qubits], ['largest_connected', r => r.connected]]),
    ['queue', r => r.queue], ['idle_eta_seconds', r => r.wait], ...(data.ranked ? [['calibrated', r => r.day]] : [])]
  return [columns.map(([name]) => name).join(separator),
    ...data.rows.map(row => columns.map(([, read]) => cell(read(row))).join(separator))].join('\n')
}
