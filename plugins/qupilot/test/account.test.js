import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { browserHere, listenForBrowser } from '../shared/browser.js'
import { account, currentMember, grantSource, origin, partnerSSO } from '../shared/account.js'
import { accountSummary, authorize } from '../adapters/dsh/account.js'
import { apply } from '../adapters/dsh/index.js'

const key = 'qpk_' + 'a'.repeat(16) + '_' + 's'.repeat(43)

// A key in the developer's own environment must not sign these tests in.
delete process.env.QUPAI_API_KEY
delete process.env.QUPAI_SERVER
for (const name of ['QUPILOT_SSO_URL', 'QUPILOT_SSO_TOKEN', 'QUPILOT_SSO_NAME']) delete process.env[name]
const start = {
  request_id: 'private-polling-handle', verification_url: origin + '/device',
  code: 'BCDF-GHJK', interval: 2, expires_in: 600,
}

function fixture(t, ...replies) {
  const notices = [], saved = [], requests = [], delays = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({ url, ...options })
    return Response.json(replies.shift(), { status: url.endsWith('/sign-ins') ? 201 : 200 })
  })
  const controller = new AbortController()
  const session = {
    signal: controller.signal, method: 'code',
    notify: value => notices.push(value), commit: value => saved.push(value),
  }
  return { controller, session, notices, saved, requests, delays,
    run: () => authorize(session, async ms => delays.push(ms)) }
}

test('QuPai device sign-in waits, backs off, and commits only the approved personal grant', async t => {
  const expires_at = new Date(Date.now() + 3600000).toISOString()
  const auth = fixture(t, start, { status: 'pending' }, { status: 'slow_down', interval: 4 },
    { status: 'slow_down', interval: 17 }, { status: 'approved', secret: key, api_key: { expires_at } })
  await auth.run()
  assert.deepEqual(auth.delays, [2000, 2000, 7000, 17000])
  assert.deepEqual(JSON.parse(auth.requests[0].body), { computer: 'QuPilot for DSH' })
  for (const [i, request] of auth.requests.entries()) {
    assert.equal(request.url, origin + '/v1/cli/sign-ins' + (i ? '/token' : ''))
    assert.equal(request.redirect, 'error')
    assert.equal(request.headers.Authorization, undefined)
    if (i) assert.deepEqual(JSON.parse(request.body), { request_id: start.request_id })
  }
  assert.equal(auth.notices[0].code, start.code)
  assert.equal(auth.notices[0].url, start.verification_url)
  assert.ok(!JSON.stringify(auth.notices).includes(start.request_id))
  assert.ok(!JSON.stringify(auth.notices).includes(key))
  assert.equal(auth.saved.length, 1)
  const credentials = { readRecord(id) { assert.equal(id, account); return auth.saved[0] } }
  assert.deepEqual(await currentMember(credentials), { secret: key, expiresAt: expires_at })
  auth.saved[0].payload.expiresAt = new Date(0).toISOString()
  await assert.rejects(currentMember(credentials), /expired/)
})

for (const [label, reply] of Object.entries({
  denied: { status: 'denied', detail: key }, expired: { status: 'expired' },
  staff: { status: 'approved', staff_session: {}, secret: key },
  malformed: { status: 'approved', secret: 'unrecognized' },
  unexpected: { status: 'unknown', detail: key },
  stale: { status: 'approved', secret: key, api_key: { expires_at: 'invalid' } },
})) {
  test('no grant for ' + label, async t => {
    const auth = fixture(t, start, reply)
    await assert.rejects(auth.run(), error => !error.message.includes(key))
    assert.deepEqual(auth.saved, [])
  })
}

test('reject a different verification origin and unsafe challenge fields before notifying', async t => {
  for (const change of [{ verification_url: 'https://invalid.example/device' }, { code: key },
    { interval: -1 }, { request_id: '' }]) {
    const auth = fixture(t, { ...start, ...change })
    await assert.rejects(auth.run())
    assert.deepEqual(auth.notices, [])
    t.mock.restoreAll()
  }
})

test('an aborted poll cannot commit a late approval', async t => {
  const auth = fixture(t, start, { status: 'approved', secret: key })
  await assert.rejects(authorize(auth.session, async () => auth.controller.abort()), { name: 'AbortError' })
  assert.equal(auth.requests.length, 1)
  assert.deepEqual(auth.saved, [])
})

// The real fetch, which the fixture replaces: a browser on this computer.
const browse = globalThis.fetch
const back = (port, query, options) => browse('http://127.0.0.1:' + port + '/callback' + query, options)
const onThisComputer = t => {
  for (const name of ['SSH_CONNECTION', 'SSH_TTY']) {
    const old = process.env[name]
    delete process.env[name]
    t.after(() => { if (old !== undefined) process.env[name] = old })
  }
}

test('Authorize brings the browser back to this computer: no code is typed and nothing waits for the next poll', async t => {
  onThisComputer(t)
  const auth = fixture(t, start, { status: 'pending' }, { status: 'approved', secret: key })
  auth.session.method = 'device'
  const pages = []
  const noticed = new Promise(resolve => { auth.session.notify = value => { auth.notices.push(value); resolve() } })
  const done = authorize(auth.session, (ms, _, { signal }) => new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason))
  }))
  await noticed
  const { computer, callback_port } = JSON.parse(auth.requests[0].body)
  assert.equal(computer, 'QuPilot for DSH')
  assert.equal(auth.notices[0].open, origin + '/device?request=' + start.code)
  assert.equal(auth.notices[0].code, start.code) // for a browser elsewhere
  // A confirmation QuPai did not make connects nobody, and the sign-in goes on waiting.
  for (const confirm of ['guess', 'one-time']) {
    const response = await back(callback_port, '?confirm=' + confirm)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer')
    pages.push(await response.text())
  }
  await done
  assert.match(pages[0], /Not connected/)
  assert.match(pages[1], /QuPilot is connected to QuPai/)
  assert.ok(!pages.join().includes(key))
  assert.deepEqual(auth.requests.slice(1).map(r => JSON.parse(r.body)),
    ['guess', 'one-time'].map(confirm => ({ request_id: start.request_id, confirm })))
  assert.equal(auth.saved[0].payload.via, 'device')
  await assert.rejects(back(callback_port, '?confirm=late')) // it listens no longer
})

test('a grant that could not be kept is not called connected on the page', async t => {
  onThisComputer(t)
  const auth = fixture(t, start, { status: 'approved', secret: key })
  Object.assign(auth.session, { method: 'device', commit() { throw new Error('disk full') } })
  const noticed = new Promise(resolve => { auth.session.notify = resolve })
  const done = assert.rejects(authorize(auth.session), /disk full/)
  await noticed
  const response = await back(JSON.parse(auth.requests[0].body).callback_port, '?confirm=one-time')
  assert.match(await response.text(), /Not connected/)
  await done
})

test('the way back takes a confirmation at its own address only, and keeps one that comes between two waits', async t => {
  const listening = await listenForBrowser()
  t.after(() => listening.close())
  for (const query of ['', '?confirm=', '?confirm=' + 'x'.repeat(129)]) assert.equal((await back(listening.port, query)).status, 404)
  assert.equal((await back(listening.port, '?confirm=a', { method: 'POST' })).status, 404)
  assert.equal((await browse('http://localhost:' + listening.port + '/callback?confirm=a').catch(() => ({ status: 404 }))).status, 404)
  void listening.next()
  listening.rest()
  const response = back(listening.port, '?confirm=between')
  await new Promise(resolve => setTimeout(resolve, 50))
  const visit = await listening.next()
  assert.equal(visit.confirm, 'between')
  visit.answer(true)
  assert.equal((await response).status, 200)
})

test('over SSH, or asked for a code, QuPai is told of no way back', async t => {
  onThisComputer(t)
  for (const [method, ssh] of [['device', '10.0.0.1 22'], ['code', undefined]]) {
    if (ssh) process.env.SSH_CONNECTION = ssh
    const auth = fixture(t, start, { status: 'approved', secret: key })
    auth.session.method = method
    await auth.run()
    delete process.env.SSH_CONNECTION
    assert.deepEqual(JSON.parse(auth.requests[0].body), { computer: 'QuPilot for DSH' })
    assert.equal(auth.notices[0].open, undefined)
    t.mock.restoreAll()
  }
  assert.equal(browserHere({ SSH_TTY: '/dev/pts/1', DISPLAY: ':0' }, 'linux'), false)
  assert.equal(browserHere({}, 'linux'), false)
  assert.equal(browserHere({ DISPLAY: ':0' }, 'linux'), true)
  assert.equal(browserHere({}, 'darwin'), true)
})

test('CLI opt-in stores a fingerprint only and detects switched or mismatched accounts', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'quspect-cli-'))
  const old = process.env.QUPAI_CREDENTIALS
  const file = join(dir, 'credentials.json')
  process.env.QUPAI_CREDENTIALS = file
  t.after(async () => {
    if (old === undefined) delete process.env.QUPAI_CREDENTIALS
    else process.env.QUPAI_CREDENTIALS = old
    await rm(dir, { recursive: true, force: true })
  })
  const auth = fixture(t)
  auth.session.method = 'cli'
  const doc = { kind: 'browser', server: origin, api_key: key, expires_at: '0001-01-01T00:00:00Z' }
  const set = data => writeFile(file, JSON.stringify({ ...doc, ...data }))
  for (const update of [{ kind: 'api_key' }, { server: 'https://other.example' }, { api_key: '' }]) {
    await set(update)
    await assert.rejects(auth.run())
  }
  await set({})
  await auth.run()
  assert.equal(auth.saved.length, 1)
  assert.ok(!JSON.stringify(auth.saved).includes(key))
  const credentials = { readRecord: () => auth.saved[0] }
  assert.equal((await currentMember(credentials)).secret, key)
  await set({ api_key: key.slice(0, -1) + 'x' })
  await assert.rejects(currentMember(credentials), /changed/)
  assert.equal(auth.requests.length, 0)
})

test('login returns at once, stays human-only and logout cancels the attempt', async t => {
  onThisComputer(t)
  const auth = fixture(t, start)
  let definition, flow, controller, deleted, route
  const ctx = {
    on() {}, effect(setup) { setup() }, tools: { register() {} },
    connection: { fetch: { register(definition) { if (definition.path.endsWith('/account')) route = definition } } },
    commands: { register(command) { definition = command } },
    credentials: {
      readRecord: () => undefined,
      async deleteRecord(id) { deleted = id },
    },
    authorization: {
      registerFlow(value) { flow = value },
      describe: () => ({ inFlight: !!controller && !controller.signal.aborted }),
      cancel: () => controller.abort(),
      async begin(req) {
        controller = new AbortController()
        await flow.run({ ...req.interaction, method: req.method, signal: controller.signal,
          commit() { assert.fail('cancelled') } })
      },
    },
  }
  apply(ctx)
  assert.equal(definition.name, 'qupilot')
  assert.equal(definition.recordInput, false)
  assert.equal(route.path, '/api/qupilot/account')
  assert.deepEqual(route.methods, ['POST'])
  const panel = (action, extra = '') => route.fetch(new Request(origin + route.path + extra, {
    method: 'POST', headers: { 'X-QuPilot-Action': action },
  }))
  assert.equal((await panel('status', '?code=bad')).status, 400)
  assert.equal((await panel('unknown')).status, 400)
  assert.equal((await route.fetch(new Request(origin + route.path))).status, 400)
  const run = rawInput => definition.handler({ rawInput })
  assert.match((await run('status')).text, /Sign in/)
  const login = await run('login')
  assert.match(login.text, /Open QuPilot/)
  assert.ok(!login.text.includes(start.request_id))
  for (const text of [login.text, (await run('login')).text, (await run('status')).text]) {
    assert.ok(!text.includes(start.code) && !text.includes(start.request_id) && !text.includes(key))
  }
  const view = await panel('status')
  assert.equal(view.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await view.json(), { state: 'pending', code: start.code, url: origin + '/device?request=' + start.code })
  assert.equal(auth.requests.length, 1)
  await run('logout')
  assert.equal(deleted, account)
  assert.ok(controller.signal.aborted)
  assert.ok(!(await run(key)).text.includes(key))
})


test('the account panel receives a bounded display name, no email, key, tenant or polling handle', async t => {
  const expiresAt = new Date(Date.now() + 3600000).toISOString()
  const record = { kind: 'grant', payload: { origin, via: 'device', secret: key, expiresAt } }
  const cred = { readRecord: () => record }
  let label = '星河演示', request
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    request = { url, ...options }
    return Response.json({ user: { display_name: label, email: 'secret@example.invalid', id: 'internal-id' },
      auth: { method: 'api_key', api_key_id: 'private' }, tenants: [{ id: 'secret' }] })
  })
  assert.deepEqual(await accountSummary(cred), { via: 'device', displayName: label, expiresAt })
  assert.equal(request.url, origin + '/v1/me')
  assert.equal(request.headers.Authorization, 'Bearer ' + key)
  assert.equal(request.redirect, 'error')
  assert.equal(request.cache, 'no-store')
  for (label of [key, 'private@example.invalid', 'abc\nxyz', 'user\u202e1', 'x'.repeat(65), null]) {
    assert.deepEqual(await accountSummary(cred), { via: 'device', expiresAt })
  }
})

test('a missing optional profile never exposes upstream errors or a stale identity', async t => {
  const record = { kind: 'grant', payload: { origin, via: 'device', secret: key } }
  let current = record
  const cred = { readRecord: () => current }
  t.mock.method(globalThis, 'fetch', async () => { throw Error(key) })
  assert.deepEqual(await accountSummary(cred), { via: 'device' })
  t.mock.restoreAll()
  t.mock.method(globalThis, 'fetch', async () => {
    current = undefined
    return Response.json({ user: { display_name: 'old identity' } })
  })
  await assert.rejects(accountSummary(cred), /sign-in changed/)
  await assert.rejects(accountSummary(cred), /Sign in/)
})

test('a key from the environment is used only without a local sign-in, and only for this platform', async t => {
  t.after(() => { delete process.env.QUPAI_API_KEY; delete process.env.QUPAI_SERVER })
  const record = { kind: 'grant', payload: { origin, via: 'device', secret: key } }
  const other = 'qpk_' + 'c'.repeat(16) + '_' + 'e'.repeat(43)
  const none = { readRecord: () => undefined }, signedIn = { readRecord: () => record }
  assert.equal(await currentMember(none), undefined)
  assert.equal(await grantSource(none), undefined)
  process.env.QUPAI_API_KEY = ' ' + other + '\n'
  assert.deepEqual(await currentMember(none), { secret: other, expiresAt: null })
  assert.equal(await grantSource(none), 'env')
  assert.equal((await currentMember(signedIn)).secret, key)
  assert.equal(await grantSource(signedIn), 'device')
  process.env.QUPAI_SERVER = origin + '/'
  assert.equal((await currentMember(none)).secret, other)
  for (const server of ['https://qupai-dev.example', 'not a url']) {
    process.env.QUPAI_SERVER = server
    await assert.rejects(currentMember(none), error => /another QuPai platform/.test(error.message) && !error.message.includes(other))
  }
  delete process.env.QUPAI_SERVER
  process.env.QUPAI_API_KEY = 'sk-something-else'
  await assert.rejects(currentMember(none), error => /not a QuPai personal key/.test(error.message) && !error.message.includes('sk-'))
})

test('the account panel names a key that came from the environment', async t => {
  t.after(() => { delete process.env.QUPAI_API_KEY })
  t.mock.method(globalThis, 'fetch', async () => { throw Error('offline') })
  process.env.QUPAI_API_KEY = key
  assert.deepEqual(await accountSummary({ readRecord: () => undefined }), { via: 'env' })
})

const sso = { QUPILOT_SSO_URL: 'https://platform.example/qupai/ticket', QUPILOT_SSO_TOKEN: 'user-token', QUPILOT_SSO_NAME: 'Example' }
const ticket = 'aGVhZA.Y2xhaW1z.c2ln'
function withSSO(t, env = sso) {
  Object.assign(process.env, env)
  t.after(() => { for (const name of Object.keys(sso)) delete process.env[name] })
}

test('SSO gives the platform the code with the user token, and shows a QuPai link instead of the code', async t => {
  withSSO(t)
  const expires_at = new Date(Date.now() + 3600000).toISOString()
  const auth = fixture(t, start, { ticket }, { status: 'approved', secret: key, api_key: { expires_at } })
  auth.session.method = 'sso'
  await auth.run()
  const [begin, platform, poll] = auth.requests
  assert.equal(platform.url, sso.QUPILOT_SSO_URL)
  assert.equal(platform.headers.Authorization, 'Bearer user-token')
  assert.equal(platform.redirect, 'error')
  assert.deepEqual(JSON.parse(platform.body), { code: start.code })
  // The platform token goes to the platform only, and the polling handle to QuPai only.
  for (const request of [begin, poll]) assert.equal(request.headers.Authorization, undefined)
  assert.ok(!platform.body.includes(start.request_id))
  assert.deepEqual(auth.notices.map(({ code, url }) => ({ code, url })),
    [{ code: undefined, url: origin + '/sso/enter?ticket=' + ticket }])
  assert.equal(auth.saved[0].payload.via, 'sso')
  const credentials = { readRecord: () => auth.saved[0] }
  assert.deepEqual(await currentMember(credentials), { secret: key, expiresAt: expires_at })
  assert.equal(await grantSource(credentials), 'sso')
})

test('SSO stops before the browser when the platform answers anything but a ticket', async t => {
  withSSO(t)
  for (const reply of [{}, { ticket: 'https://evil.example' }, { ticket: ticket + '&next=/x' }, { ticket: 'a'.repeat(9000) }]) {
    const auth = fixture(t, start, reply)
    auth.session.method = 'sso'
    await assert.rejects(auth.run(), /^Error: SSO returned no ticket/)
    assert.deepEqual([auth.notices, auth.saved], [[], []])
    t.mock.restoreAll()
  }
  const auth = fixture(t, start)
  auth.session.method = 'sso'
  t.mock.method(globalThis, 'fetch', async url => url === sso.QUPILOT_SSO_URL
    ? new Response('secret body', { status: 403 }) : Response.json(start, { status: 201 }))
  await assert.rejects(auth.run(), error => /HTTP 403/.test(error.message) && !error.message.includes('secret body'))
})

test('SSO is offered only where the platform set it up, over https', () => {
  assert.equal(partnerSSO({}), undefined)
  assert.equal(partnerSSO(sso).name, 'Example')
  assert.equal(partnerSSO({ ...sso, QUPILOT_SSO_NAME: 'a\u202eb' }).name, undefined)
  assert.ok(partnerSSO({ ...sso, QUPILOT_SSO_URL: 'http://127.0.0.1:8080/ticket' }))
  for (const change of [{ QUPILOT_SSO_URL: 'http://platform.example/ticket' }, { QUPILOT_SSO_URL: 'not an address' },
    { QUPILOT_SSO_URL: 'https://user:pass@platform.example/' }, { QUPILOT_SSO_TOKEN: '' }, { QUPILOT_SSO_URL: '' }]) {
    assert.throws(() => partnerSSO({ ...sso, ...change }), /not set up correctly/)
  }
})

test('the panel offers SSO and opens its link; the conversation never shows the ticket', async t => {
  withSSO(t)
  const auth = fixture(t, start, { ticket })
  let definition, flow, controller, route
  apply({
    on() {}, effect(setup) { setup() }, tools: { register() {} },
    connection: { fetch: { register(value) { if (value.path.endsWith('/account')) route = value } } },
    commands: { register(command) { definition = command } },
    credentials: { readRecord: () => undefined, async deleteRecord() {} },
    authorization: {
      registerFlow(value) { flow = value },
      describe: () => ({ inFlight: !!controller && !controller.signal.aborted }),
      cancel: () => controller.abort(),
      async begin(req) {
        controller = new AbortController()
        await flow.run({ ...req.interaction, method: req.method, signal: controller.signal, commit() { assert.fail('cancelled') } })
      },
    },
  })
  const panel = async action => (await route.fetch(new Request(origin + route.path, {
    method: 'POST', headers: { 'X-QuPilot-Action': action },
  }))).json()
  assert.deepEqual(await panel('status'), { state: 'signed-out', sso: { name: 'Example' } })
  const pending = { state: 'pending', url: origin + '/sso/enter?ticket=' + ticket, sso: { name: 'Example' } }
  assert.deepEqual(await panel('login sso'), pending)
  assert.deepEqual(await panel('status'), pending)
  for (const command of ['login sso', 'status']) {
    const { text } = await definition.handler({ rawInput: command })
    assert.ok(!text.includes(ticket) && !text.includes(start.code) && !text.includes('user-token'))
  }
  assert.equal(auth.requests.length, 2)
  await definition.handler({ rawInput: 'logout' })
})
