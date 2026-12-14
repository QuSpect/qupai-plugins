// Counts and empirical probabilities always share the full shot denominator.
// The scale includes every displayed interval and is stable when paging.
export function distribution(data, probability, log, errors) {
  const factor = probability ? 1 / data.shots : 1
  const sigma = count => Math.sqrt(count * (1 - count / data.shots)) * factor
  const peak = Math.max(...data.rows.map(([, count]) => count * factor + (errors ? sigma(count) : 0)))
  const limit = Math.min(data.shots * factor, peak)
  const floor = log ? (probability ? data.rows.findLast(([,n]) => n > 0)[1] * factor : 1) / 2 : 0
  const ticks = []
  let cap
  if (log) {
    cap = limit
    ticks.push(floor)
    for (let p = Math.ceil(Math.log10(floor)); p < Math.log10(cap); p++) {
      const v = 10 ** p
      const pos = Math.log(v / floor) / Math.log(cap / floor)
      if (pos > 0.15 && pos < 0.85 && pos - Math.log(ticks.at(-1) / floor) / Math.log(cap / floor) > 0.17) ticks.push(v)
    }
    ticks.push(cap)
  } else {
    const magnitude = Math.pow(10, Math.floor(Math.log10(limit)))
    const step = [0.2, 0.25, 0.5, 1, 2].map(n => n * magnitude)
      .find(n => n * 5 >= limit && (probability || n >= 1 && Number.isInteger(n))) ?? Math.max(1, magnitude)
    cap = Math.min(data.shots * factor, Math.ceil(limit / step) * step)
    for (let i = 0; i * step < cap * 0.93; i++) ticks.push(i * step)
    ticks.push(cap)
  }
  const place = v => log ? (v <= floor ? 0 : Math.log(v / floor) / Math.log(cap / floor)) : v / cap
  const position = v => Math.min(1, Math.max(0, place(v)))
  function bar(count) {
    const v = count * factor
    const s = sigma(count)
    return { ratio: position(v), sigma: s, low: position(v - s), high: position(v + s) }
  }
  return { ticks: ticks.map(n => [n, position(n)]), bar, cap, floor }
}

export function tableText(data, separator) {
  return ['state' + separator + 'count' + separator + 'probability',
    ...data.rows.map(([key, n]) => [key, n, n / data.shots].join(separator))].join('\n')
}
