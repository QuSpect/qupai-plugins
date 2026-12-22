import { randomUUID } from 'node:crypto'
import { lstat, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { isAbsolute, join } from 'node:path'
import { privateFolder } from './storage.js'
import { chipTable } from '../../shared/chip-text.js'
import { chipCalibration, liveChips } from '../../shared/chips.js'
import { localResult, localSummary } from '../../shared/local.js'
import { sampleData } from '../../shared/sampling.js'
import { versusText } from '../../shared/versus.js'
import { tableText } from '../../shared/distribution.js'
import { checkQubo, circuitNames, displayedCircuit } from '../../shared/quspect.js'

// All names are chosen locally. Never interpret paths, scripts or markup from
// the service. The SVG is displayed only as an image, and labels as text nodes.
async function save(files, data, { template, home }) {
  const dir = join(privateFolder('results', home), randomUUID())
  await mkdir(dir, { mode: 0o700 })
  try {
    const values = { ...data, files: Object.keys(files) }
    const html = template.replaceAll('%%NONCE%%', randomUUID())
      .replace('%%PAYLOAD%%', Buffer.from(JSON.stringify(values)).toString('base64'))
    const outputs = { 'preview.html': html, ...files }
    for (const [name, value] of Object.entries(outputs)) {
      await writeFile(join(dir, name), value, { flag: 'wx', mode: 0o600 })
    }
    return Object.keys(outputs).map(name => join(dir, name))
  } catch (error) {
    await rm(dir, { recursive: true, force: true }).catch(() => {})
    throw error
  }
}

const saveCircuit = (values, options) => {
  const files = {}
  for (const [path, key] of Object.entries(circuitNames)) {
    if (values[key]) files[path] = values[key]
  }
  return save(files, { image: Buffer.from(values.svg).toString('base64') }, options)
}
const saveSample = (sample, text, options) =>
  save({ 'sampling.csv': tableText(sample, ',') + '\n', 'sampling.json': text + '\n' }, { sample }, options)

const reply = (text, isError = false) => ({ content: [{ type: 'text', text }], ...(isError ? { isError } : {}) })

export async function present(name, args, result, options) {
  const text = (result.content ?? []).filter(b => b.type === 'text').map(b => b.text).join('\n')
    || JSON.stringify(result.structuredContent)
  if (result.isError) return reply(text || 'QuSpect could not complete this operation.', true)
  if (name === 'render_circuit_svg') {
    const values = displayedCircuit(result)
    if (!values) return reply('No safe QuSpect diagram was returned. Do not invent one.', true)
    const saved = await saveCircuit(values, options)
    return reply('QuSpect circuit. Link the preview first, then briefly interpret the result.\n' + saved.join('\n'))
  }
  if (!text) return reply('QuSpect returned no readable result.', true)
  if (name === 'run_sampling' || name === 'run_noisy_sampling' || name === 'emulate_on_device') {
    const sample = sampleData(text, name === 'run_sampling' ? 'ideal' : name === 'emulate_on_device' ? 'emulated' : 'noisy')
    if (!sample) return reply(text + '\nNo chart was created. Check the returned counts and shots.')
    try {
      const saved = await saveSample(sample, text, options)
      return reply(text + (sample.versus ? '\n' + versusText(sample.versus, sample.chip.name) : '') + '\nQuSpect measurement distribution. Link the preview above the interpretation.\n' + saved.join('\n'))
    } catch { return reply(text + '\nCould not save the local chart. Do not repeat the simulation.') }
  }
  return reply(name === 'solve_qubo' ? checkQubo(args.matrix, text) : text)
}

// The host's working directory is not known here, so a path has to be absolute.
async function readLocal(path, limit) {
  if (!isAbsolute(path)) throw new Error('Give the absolute path of ' + path + '.')
  const info = await lstat(path).catch(() => undefined)
  if (!info?.isFile()) throw new Error('There is no file at ' + path + '. Run the script first, then give the path it saved.')
  if (info.size > limit) throw new Error(path + ' is too large to draw.')
  return readFile(path, 'utf8')
}

// The same offline pages as a hosted result, from files a script on this machine saved.
export async function presentLocal(args, options) {
  const result = await localResult(args, readLocal)
  const pages = []
  if (result.files) pages.push((await saveCircuit(result.files, options))[0])
  if (result.sample) pages.push((await saveSample(result.sample, result.counts, options))[0])
  if (result.chips) {
    pages.push((await save({ 'ranking.csv': chipTable(result.chips, ',') + '\n', 'ranking.json': result.ranking + '\n' }, { chips: result.chips }, options))[0])
  }
  return reply('Local QuSpect run. Link the preview first, then briefly interpret the result.\n' + localSummary(result) + '\n' + pages.join('\n'))
}

// The chips as text, since what is online now has no use tomorrow, and each calibration as a file for the
// ranking script on this machine.
export async function presentChips(name, args, { secret, home, ranker, signal }) {
  if (name === 'live_chips') return reply((await liveChips(secret, args, signal)).text + '\nShow the chips as a short table.')
  const dir = join(privateFolder('results', home), randomUUID())
  const write = async (file, text) => {
    await mkdir(dir, { recursive: true, mode: 0o700 })
    await writeFile(join(dir, file), text, { flag: 'wx', mode: 0o600 })
    return join(dir, file)
  }
  return reply(await chipCalibration(secret, args, { write, ranker }, signal))
}
