// An emulated chip beside a perfect computer: how many runs of the same circuit came out right on each. The DSH card,
// the offline page and the model's text all take it from here.
const enough = 100

// Right is an outcome the perfect run gives too. That says something only when the perfect run keeps to a few outcomes
// and gives each of them often. Otherwise its one likely answer is compared, and with no such answer there is nothing to say.
export function versusData(rows, shots, bits, ideal) {
  const given = ideal?.counts && typeof ideal.counts === 'object' && !Array.isArray(ideal.counts) ? Object.entries(ideal.counts) : []
  if (!given.length || given.length > 64 || !(shots >= enough) || !(ideal.shots >= enough)) return
  let total = 0
  for (const [state, n] of given) {
    if (state.length !== bits || !/^[01]+$/.test(state) || !Number.isSafeInteger(n) || n < 0) return
    total += n
  }
  if (total !== ideal.shots) return
  const real = new Map(rows)
  const perfect = given.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])
  if (perfect.length * 2 <= 2 ** bits && perfect.at(-1)[1] >= total * .02) {
    const states = perfect.map(([state]) => state)
    return { states, right: states.reduce((sum, state) => sum + (real.get(state) ?? 0), 0), shots, perfect: total, total }
  }
  const [answer, n] = perfect[0]
  if (n >= total * .6) return { answer, right: real.get(answer) ?? 0, shots, perfect: n, total }
}

// An outcome counted as wrong by the comparison, so the bars and the dots agree. Without a comparison none is.
export const isMistake = (v, state) => !!v && (v.answer ? state !== v.answer : !v.states.includes(state))

// 100 only when every run was right, and 0 only when none was.
export const ofHundred = (n, total) => n === total ? 100 : n === 0 ? 0 : Math.min(99, Math.max(1, Math.round(100 * n / total)))

// A hundred runs as ten rows of ten, the right ones first.
export const dotGrid = right => Array.from({ length: 100 }, (_, i) => ({ x: 6 + 12 * (i % 10), y: 6 + 12 * Math.floor(i / 10), right: i < right }))

export function versusWords(v, t) {
  const count = n => n.toLocaleString('en-US')
  const runs = (n, total) => t(count(n) + ' of ' + count(total) + ' runs', count(total) + ' 次中 ' + count(n) + ' 次')
  const good = v.answer ? t(' gave ', '得到 ') + v.answer : t(' right', '正确')
  return {
    perfect: runs(v.perfect, v.total) + good, chip: runs(v.right, v.shots) + good,
    meaning: v.answer ? t('Compared: the perfect computer’s most likely answer, ' + v.answer + '.', '比较的是完美计算机最可能给出的答案 ' + v.answer + '。')
      : t('Right: an outcome the perfect computer gives too.', '“正确”指完美计算机也会给出的结果。'),
  }
}

// What the chip's side is called and what is said under it. An example chip is made up, so it never reads as a real one.
export const chipTitle = (chip, t) => chip.example ? t('Example chip, emulated', '示例芯片（仿真）') : t('Real chip, emulated', '真实芯片（仿真）')
export const chipLine = (chip, t) => chip.example ? t('Emulated · example chip', '芯片仿真 · 示例芯片') : t('Emulated chip · ', '芯片仿真 · ') + chip.name
export const chipUnder = (chip, t) => (chip.example ? t('Made up, with typical error rates', '虚构的芯片，误差取常见水平') : chip.name)
  + (chip.changed ? chip.example ? t(' · noise changed', ' · 噪声已改') : t(' · not as calibrated', ' · 非校准状态') : '')

export function versusText(v, chip) {
  const words = versusWords(v, text => text)
  return 'The same circuit on a perfect computer: ' + words.perfect + '. On ' + (chip.example ? 'an example chip' : chip.name) + ', emulated: ' + words.chip + '. ' + words.meaning
    + ' The user sees both side by side. Begin the answer with these two numbers in everyday words, and say that '
    + (chip.example ? 'the chip is a made-up example with typical error rates, not a real one.' : 'the chip was emulated, not used.')
}
