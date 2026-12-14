// DSH serves a single browser factory. Assemble only checked-in files and
// validate the result without executing any of it in Node.
import { readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')

function moduleBody(file) {
  const body = read(file)
    .replace(/^import \{ [^\n]+ \} from '(?:\.\.\/figure-data|\.\/figures|\.\/distribution)\.js'\n/gm, '')
    .replace(/^export (?=function |const )/gm, '')
  if (/^(?:import|export) /m.test(body)) throw new Error('Unhandled browser module declaration in ' + file)
  return body
}

function inject(template, marker, value) {
  const parts = template.split(marker)
  if (parts.length !== 2) throw new Error('Expected a single ' + marker + ' in the client template.')
  return parts.join(value)
}

export function buildClient() {
  const parts = ['figure-data.js', 'web/figures.js', 'web/distribution.js', 'web/figure-view.js']
  const figures = parts.map(moduleBody).join('\n') + '\nconst figureStyles = ' + JSON.stringify(read('web/figures.css'))
  const orbit = 'data:image/svg+xml;base64,' + Buffer.from(read('icon.svg')).toString('base64')
  const account = 'const accountStyles = ' + JSON.stringify(read('web/account.css')) + '\nconst orbit = ' + JSON.stringify(orbit)
  const template = inject(read('web/client.js'), '/* quspect:figures */', figures)
  const source = inject(template, '/* qupilot:account */', account)
  new Script(source, { filename: 'client.js' })
  return source
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('client.js', root), buildClient())
}
