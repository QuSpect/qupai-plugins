import { spawn } from 'node:child_process'
import { createServer } from 'node:http'

// The browser's way back to this process. The QuPai page it opened sends it to
// http://127.0.0.1:<port>/callback with the confirmation QuPai made when the
// person pressed Authorize. Nothing here trusts who calls: QuPai gives nothing
// for a confirmation it did not make, and the sign-in goes on waiting.

const overSSH = env => !!(env.SSH_CONNECTION || env.SSH_TTY)

// Whether a browser of the person's may run on this computer. Over SSH it runs on theirs.
export const browserMayReturn = (env = process.env) => !overSSH(env)

// Whether this process itself can open one.
export const browserHere = (env = process.env, platform = process.platform) =>
  !overSSH(env) && (platform !== 'linux' || !!(env.DISPLAY || env.WAYLAND_DISPLAY))

const page = (title, en, zh) => `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title} · QuPai</title>
<style>:root{color-scheme:light dark}body{font:16px/1.6 system-ui,sans-serif;max-width:32rem;margin:20vh auto;padding:0 1.5rem}h1{font-size:1.25rem}</style>
<h1>${title}</h1><p>${en}</p><p lang="zh">${zh}</p></html>
`
const connected = page('Connected', 'QuPilot is connected to QuPai. You can close this page and go back.',
  'QuPilot 已连接 QuPai。可以关闭此页，返回继续使用。')
const notConnected = page('Not connected', 'QuPilot could not be connected. Go back and sign in again.',
  'QuPilot 没有连接成功。请返回后重新登录。')

// Listen on a free port of 127.0.0.1 alone, so no other computer reaches it.
// `next` resolves to the next browser that came: the confirmation it carried and
// `answer(ok)`, which says on its page what came of it. `rest` stops waiting for one;
// a browser that comes then is kept for the next `next`.
export async function listenForBrowser() {
  const visits = []
  let wake
  const server = createServer((request, response) => {
    const { port } = server.address() ?? {}
    const url = URL.canParse(request.url, 'http://127.0.0.1') ? new URL(request.url, 'http://127.0.0.1') : undefined
    const confirm = url?.searchParams.get('confirm')
    const headers = { 'Cache-Control': 'no-store', Connection: 'close', 'Referrer-Policy': 'no-referrer' }
    // Reached by this address alone, not by a name someone points at 127.0.0.1.
    if (request.method !== 'GET' || request.headers.host !== '127.0.0.1:' + port || url?.pathname !== '/callback'
      || !confirm || confirm.length > 128) {
      response.writeHead(404, headers).end()
      return
    }
    visits.push({
      confirm,
      answer(ok) {
        if (response.writableEnded) return
        response.writeHead(200, {
          ...headers, 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
        }).end(ok ? connected : notConnected)
      },
    })
    wake?.()
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  return {
    port: server.address().port,
    next: () => new Promise(resolve => {
      const take = () => { wake = undefined; resolve(visits.shift()) }
      if (visits.length) take()
      else wake = take
    }),
    rest() { wake = undefined },
    close() {
      for (const visit of visits.splice(0)) visit.answer(false)
      server.close()
      server.closeIdleConnections()
    },
  }
}

// Open the person's browser. False when this computer has no way to.
export function openBrowser(address, platform = process.platform) {
  const [command, args] = platform === 'darwin' ? ['open', [address]]
    : platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', address]]
    : ['xdg-open', [address]]
  return new Promise(resolve => {
    const child = spawn(command, args, { stdio: 'ignore', detached: true })
    child.once('error', () => resolve(false))
    child.once('spawn', () => { child.unref(); resolve(true) })
  })
}
