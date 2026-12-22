import { watchFile, unwatchFile } from 'node:fs'
import { Server } from '@modelcontextprotocol/server'
import manifest from '../../package.json' with { type: 'json' }
import { grants } from './storage.js'
import { remote, safeReason, signedOutHelp } from './session.js'
import { present, presentChips, presentLocal } from './artifacts.js'
import { currentMember } from '../../shared/account.js'
import { chipProblem, chipTools } from '../../shared/chips.js'
import { showResult } from '../../shared/local.js'

const statusName = 'qupilot_status'
const localTool = { ...showResult, description: showResult.description + ' Give absolute paths. The answer names a preview page to link.' }
const message = (text, isError = false) => ({ content: [{ type: 'text', text }], ...(isError ? { isError } : {}) })

// Low-level MCP handlers let the remote service own the input schemas and
// expose exactly the reviewed subset. No generic forwarder, local shell,
// account-reading tool, login or tool execution is triggered at startup.
export function createBridge(target, { instructions, template, ranker, home, credentials = grants(target, home) }) {
  const connection = remote(target, credentials)
  const server = new Server({ name: 'QuPilot', version: manifest.version }, {
    capabilities: { tools: { listChanged: true } }, instructions,
  })
  const change = async () => {
    await connection.refreshGrant()
    void server.sendToolListChanged().catch(() => {})
  }
  if (credentials.file) watchFile(credentials.file, { persistent: false, interval: 2000 }, change)
  server.onclose = () => {
    if (credentials.file) unwatchFile(credentials.file, change)
    connection.reset()
  }
  async function discover() {
    try {
      const catalog = await connection.catalog()
      return catalog ? { catalog } : { reason: signedOutHelp(target) }
    } catch (error) { return { reason: safeReason(error, target) } }
  }
  server.setRequestHandler('tools/list', async () => {
    const { catalog, reason } = await discover()
    if (!catalog) {
      return { tools: [{
        name: statusName, description: 'Check QuPilot availability. ' + reason,
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      }, localTool] }
    }
    return { tools: [localTool, ...chipTools, ...[...catalog.values()].map(({ name, description, inputSchema }) => ({ name, description, inputSchema }))] }
  })
  server.setRequestHandler('tools/call', async (request, ctx) => {
    const { name, arguments: args = {} } = request.params
    // A local run needs neither an account nor a connection.
    if (name === localTool.name) {
      try { return await presentLocal(args, { template, home }) }
      catch (error) { return message(error.message, true) }
    }
    const { catalog, reason } = await discover()
    if (name === statusName) return message(reason || 'QuSpect connected. Refresh your tool list.')
    if (!catalog) return message(reason, true)
    // Read with the account that is signed in now, like every other call.
    if (chipTools.some(tool => tool.name === name)) {
      const { signal } = ctx.mcpReq
      try { return await presentChips(name, args, { secret: (await currentMember(credentials)).secret, home, ranker, signal }) }
      catch (error) { signal.throwIfAborted(); return message(chipProblem(error), true) }
    }
    const tool = catalog.get(name)
    if (!tool) return message('This operation is unavailable in QuPilot.', true)
    try {
      const result = await tool.invoke(args, ctx.mcpReq.signal)
      return await present(name, args, result, { template, home })
    } catch (error) {
      return message(safeReason(error, target) + ' Do not automatically repeat a computation.', true)
    }
  })
  return server
}
