import { build } from 'esbuild'
import { isBuiltin } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { buildPreview } from './build-client.mjs'

// Plugin caches are independent of npm's npx cache. Bundle the MCP client
// and server once at pack time so both hosts can launch offline with Node.
const root = fileURLToPath(new URL('../', import.meta.url))
const built = await build({
  absWorkingDir: root, entryPoints: ['adapters/native/stdio.js'], outfile: 'dist/qupilot-mcp.cjs',
  bundle: true, platform: 'node', format: 'cjs', target: 'node22', loader: { '.py': 'text' },
  plugins: [{
    name: 'qupilot-preview',
    setup(builder) {
      builder.onLoad({ filter: /\/preview\.html$/ }, () => ({ contents: buildPreview(), loader: 'text' }))
    },
  }],
  write: false, metafile: true, legalComments: 'inline',
})
const outputs = Object.values(built.metafile.outputs)
if (outputs.length !== 1 || outputs[0].imports.some(item => !isBuiltin(item.path))) {
  throw new Error('The standalone MCP process has unresolved dependencies.')
}

// Include the license from each package that contributes bytes to this build.
const packages = new Set()
for (const [path, info] of Object.entries(outputs[0].inputs)) {
  const prefix = path.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)
  if (prefix && info.bytesInOutput) packages.add(prefix[0])
}
const read = path => readFileSync(join(root, path), 'utf8')
const notices = [...packages].sort().map(path => {
  const { name, version } = JSON.parse(read(path + '/package.json'))
  return name + ' ' + version + '\n\n' + read(path + '/LICENSE').trim() + '\n'
})
mkdirSync(join(root, 'dist'), { recursive: true })
writeFileSync(join(root, 'dist', 'THIRD-PARTY-NOTICES.txt'), notices.join('\n'))
writeFileSync(join(root, 'dist', 'qupilot-mcp.cjs'), built.outputFiles[0].contents)
