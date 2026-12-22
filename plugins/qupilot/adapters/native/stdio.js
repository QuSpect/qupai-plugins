import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import { createBridge } from './server.js'
import template from './preview.html'
import ranker from '../../skills/real-chips/scripts/rank_chips.py'

// The installer copies this self-contained bundle into the host's plugin.
// Only MCP protocol messages may be written to stdout.
async function main() {
  const instructions = readFileSync(join(__dirname, 'instructions.md'), 'utf8')
  const server = createBridge(process.argv[2], { instructions, template, ranker })
  process.once('SIGTERM', () => { void server.close() })
  process.once('SIGINT', () => { void server.close() })
  await server.connect(new StdioServerTransport())
}

main().catch(() => {
  console.error('QuPilot MCP could not start. Reinstall the QuPilot plugin for this client.')
  process.exitCode = 1
})
