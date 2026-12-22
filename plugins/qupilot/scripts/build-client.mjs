// DSH serves a single browser factory. Assemble only checked-in files and
// validate the result without executing any of it in Node.
import { readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = file => readFileSync(new URL(file, root), 'utf8')
const orbit = 'data:image/svg+xml;base64,' + Buffer.from(read('icon.svg')).toString('base64')

function moduleBody(file) {
  const body = read(file)
    .replace(/^import \{ [^\n]+ \} from '(?:\.\.\/\.\.\/\.\.\/shared\/(?:figure-data|sampling|distribution|seal|chip-data|chip-text|versus|questions|qasm)|\.\/(?:figures|hardware-view|sampling|versus))\.js'\n/gm, '')
    .replace(/^export (?=async function |function |const )/gm, '')
  if (/^(?:import|export) /m.test(body)) throw new Error('Unhandled browser module declaration in ' + file)
  return body
}

function inject(template, marker, value) {
  const parts = template.split(marker)
  if (parts.length !== 2) throw new Error('Expected a single ' + marker + ' in the client template.')
  return parts.join(value)
}

export function buildClient() {
  const parts = ['shared/figure-data.js', 'shared/versus.js', 'shared/questions.js', 'shared/sampling.js', 'shared/distribution.js', 'shared/seal.js',
    'shared/chip-text.js', 'shared/chip-data.js', 'shared/qasm.js',
    'adapters/dsh/web/figures.js', 'adapters/dsh/web/hardware-view.js', 'adapters/dsh/web/figure-view.js']
  const figures = parts.map(moduleBody).join('\n') + '\nconst figureStyles = ' + JSON.stringify(read('adapters/dsh/web/figures.css'))
  const account = 'const accountStyles = ' + JSON.stringify(read('adapters/dsh/web/account.css')) + '\nconst orbit = ' + JSON.stringify(orbit)
  const template = inject(read('adapters/dsh/web/client.js'), '/* quspect:figures */', figures)
  const source = inject(template, '/* qupilot:account */', account)
  new Script(source, { filename: 'client.js' })
  return source
}

// Both renderers use the same scale, uncertainty and full-shot denominator.
export function buildPreview() {
  const template = inject(read('adapters/native/preview.html'), '%%ORBIT%%', orbit)
  const html = inject(template, '/* qupilot:distribution */', ['distribution', 'chip-text', 'versus'].map(name => moduleBody('shared/' + name + '.js')).join(''))
  new Script(html.match(/<script nonce="%%NONCE%%">([\s\S]+)<\/script>/)[1], { filename: 'preview.html' })
  return html
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('client.js', root), buildClient())
}
