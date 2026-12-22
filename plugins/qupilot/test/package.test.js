import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { buildClient } from '../scripts/build-client.mjs'
import { allowed } from '../shared/quspect.js'
import { chipTools } from '../shared/chips.js'
import pkg from '../package.json' with { type: 'json' }

const root = new URL('../', import.meta.url)
const text = path => readFileSync(new URL(path, root), 'utf8')
const entries = path => readdirSync(new URL(path, root)).sort()
const skills = ['algorithm-index', 'circuit-recipes', 'ising-optimization', 'max-cut', 'quspect-api', 'real-chips', 'sandbox-sdk', 'variational']

test('one package provides the QuPilot executable, DSH bundle and browser factory', () => {
  const lock = JSON.parse(text('package-lock.json'))
  assert.equal(pkg.name, '@quspect/qupilot')
  assert.equal(pkg.version, lock.version)
  assert.equal(pkg.version, lock.packages[''].version)
  assert.equal(pkg.bin.qupilot, 'bin/qupilot.mjs')
  assert.ok(text(pkg.bin.qupilot).startsWith('#!/usr/bin/env node'))
  assert.ok(!pkg.private)
  for (const hook of ['install', 'preinstall', 'postinstall']) assert.equal(pkg.scripts[hook], undefined)
  const patch = text(pkg.dsh.bundle.patch)
  assert.ok(patch.includes("name: '" + pkg.name + "'"))
  assert.ok(patch.includes("resolve('" + pkg.name + "/package.json')"))
  assert.match(patch, /includeDefaultRoots: false/)
  assert.doesNotMatch(patch, /preset|model|api_key|llm/)
  for (const locale of ['en', 'zh']) assert.equal(JSON.parse(text('locale/' + locale + '.json')).meta.title, 'QuPilot')
})

test('each locale names a DSH detail page that opens with one packed picture', () => {
  assert.ok(pkg.files.includes('docs'))
  for (const locale of ['en', 'zh']) {
    const { detail, description } = JSON.parse(text('locale/' + locale + '.json')).meta
    assert.match(detail, /^docs\/[\w.-]+\.md$/)
    assert.ok(description.length > 40)
    const page = text(detail)
    const image = page.split('\n')[0].match(/^!\[[^\]\n]{20,}\]\(([\w.-]+\.png)\)$/)
    assert.ok(image, detail + ' opens with an image line that has alternative text')
    // DSH drops raw HTML, shows relative links as plain text, and gives the page a 560-pixel window.
    assert.equal(page.match(/!\[/g).length, 1)
    assert.doesNotMatch(page, /<[a-z!/]/i)
    assert.equal([...page.matchAll(/\]\(([^)]+)\)/g)].filter(m => m[1] !== image[1] && !m[1].startsWith('https://')).length, 0)
    for (const command of ['/qupilot login', '/qupilot status', '/qupilot logout']) assert.ok(page.includes(command))
    const picture = readFileSync(new URL('docs/' + image[1], root))
    assert.equal(picture.subarray(1, 4).toString(), 'PNG')
    assert.ok(picture.length < 1048576)
    // 1920 pixels wide at most 860 high: at DSH's page width the first section stays in view under it.
    assert.equal(picture.readUInt32BE(16), 1920)
    assert.ok(picture.readUInt32BE(20) <= 860)
  }
})

test('the bundled client builds deterministically without browser-side modules or account secrets', () => {
  const client = buildClient()
  assert.equal(client, buildClient())
  assert.ok(client.includes("id: '" + pkg.name + "'"))
  assert.match(client, /conversation\.chat\.node/)
  assert.match(client, /api\/qupilot\/account/)
  assert.doesNotMatch(client, /dangerouslySetInnerHTML|innerHTML|eval\(|new Function/)
  // Results are drawn where they were produced (the chat node). The place under a finished answer holds one entry
  // only: the Run on hardware button with its run.
  assert.equal(client.match(/name: 'conversation\.chat\.turnTail'/g)?.length, 1)
  assert.match(client, /name: 'conversation\.chat\.turnTail', id: '@quspect\/qupilot\/hardware',\n\s*\}, HardwareTail\)/)
  assert.match(client, /name: 'conversation\.chat\.node', key: figureEvents\.kind,\n\s*\}, Figures\)/)
  assert.doesNotMatch(client, /^(?:import|export) |\/v1\/me|Bearer |process\.env/m)
  assert.deepEqual([...client.matchAll(/require\('([^']+)'\)/g)].map(m => m[1]), ['react'])
})

test('the prompt routes to exactly eight skills with working reference links', () => {
  const guide = text('prompts/qupilot.md')
  assert.deepEqual(entries('skills'), skills)
  for (const skill of skills) {
    const content = text('skills/' + skill + '/SKILL.md')
    assert.ok(guide.includes(skill))
    assert.ok(content.includes('name: ' + skill + '\n'))
    assert.match(content, /^description: [A-Za-z]/m)
    assert.doesNotMatch(content, /LoadSkill|ReadArtifact|PresentFiles|\/workspace\/|model_file|result_file/)
    for (const [, owner, file] of content.matchAll(/(?:([\w-]+) 的 )?`references\/([\w-]+\.md)`/g)) {
      assert.ok(text('skills/' + (owner || skill) + '/references/' + file).length > 0)
    }
  }
})

test('every skill runs on this machine first and never asks for a sign-in to do it', () => {
  assert.match(text('prompts/qupilot.md'), /^- Run on this machine first/m)
  for (const skill of ['circuit-recipes', 'ising-optimization', 'max-cut', 'quspect-api', 'variational']) {
    const content = text('skills/' + skill + '/SKILL.md')
    assert.match(content, /默认在本机运行，是否登录 QuPai 都一样/, skill)
    assert.match(content, /`sandbox-sdk`/, skill)
    assert.match(content, /`show_result`/, skill)
    assert.doesNotMatch(content, /未登录时，引导用户/, skill)
  }
  // Each hosted tool has its local equal in one table, or says that this machine has none.
  const table = text('skills/sandbox-sdk/references/local-tools.md')
  for (const name of [...allowed, ...chipTools.map(tool => tool.name)]) assert.ok(table.includes('`' + name + '`'), name)
})

test('all 74 algorithm references are indexed once', () => {
  const base = 'skills/algorithm-index/references/'
  const refs = [...text(base + 'index.yaml').matchAll(/file: "(.+?\.md)"/g)].map(m => m[1])
  assert.equal(refs.length, 74)
  assert.equal(new Set(refs).size, 74)
  assert.deepEqual(refs.sort(), entries(base).filter(n => n.endsWith('.md')))
})
