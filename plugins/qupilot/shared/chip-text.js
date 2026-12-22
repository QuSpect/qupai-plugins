// How a chip's state is said, and its table. The DSH card and the offline page both use these; `t` picks the language.
export const chipState = (row, t) => row.online === true ? t('Online', '在线') : row.online === false ? t('Offline', '离线') : t('Unknown', '未知')

const duration = (seconds, t) => seconds < 60 ? t('under 1 min', '不到 1 分钟')
  : seconds < 5400 ? Math.round(seconds / 60) + t(' min', ' 分钟') : Math.round(seconds / 3600) + t(' h', ' 小时')
export function chipQueue(row, t) {
  const wait = row.wait > 0 ? duration(row.wait, t) : null
  if (row.queue == null) return row.wait === 0 ? t('Free', '空闲') : wait ? '≈ ' + wait : '–'
  return row.queue.toLocaleString('en-US') + (wait ? ' · ≈ ' + wait : '')
}

export const chipAge = (row, t) => row.age == null ? null : row.age === 0 ? t('same day', '当天') : row.age === 1 ? t('1 day old', '1 天前') : row.age + t(' days old', ' 天前')
// What the reader has to know about the dates of a ranking, one line for each kind.
export function chipDates(rows, t) {
  const list = found => found.map(row => row.target).join(t(', ', '、'))
  const old = rows.filter(row => row.old), undated = rows.filter(row => !row.day)
  return [old.length ? '⚠ ' + t('Calibrated more than a week before it was read, so the chip may have changed: ', '校准早于读取一周以上，芯片状态可能已经变化：') + list(old) + t('. Placed below the online chips with a recent calibration.', '。排在校准较新的在线芯片之后。') : null,
    undated.length ? t('The vendor gives no calibration date for ', '厂商没有给出校准日期：') + list(undated) + t('.', '。') : null].filter(Boolean)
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
    ['queue', r => r.queue], ['idle_eta_seconds', r => r.wait], ...(data.ranked ? [['calibrated', r => r.day], ['calibration_age_days', r => r.age]] : [])]
  return [columns.map(([name]) => name).join(separator),
    ...data.rows.map(row => columns.map(([, read]) => cell(read(row))).join(separator))].join('\n')
}
