// Codex CLI installs a local marketplace entry using Agent Plugins v1.
const schema = 'https://agent-plugins.org/schemas/1.0.0/'
export const codex = {
  id: 'codex',
  guidance: 'Use Codex skill discovery and the QuSpect MCP tools. Run locally as the sandbox-sdk skill describes and draw the saved files with show_result. When qupilot_status is listed, QuPai is not connected and the hosted tools are absent. Discover deferred tools by short name. Link local previews using Markdown links with absolute paths. Put the diagram first, then the distribution and your interpretation.',
  files({ market, plugin }) {
    return {
      '.agents/plugins/marketplace.json': {
        name: market, plugins: [{
          name: plugin.name, category: 'Productivity',
          source: { source: 'local', path: './plugins/qupilot' },
          policy: { installation: 'AVAILABLE', authentication: 'ON_USE' },
        }],
      },
      'plugins/qupilot/plugin.json': { $schema: schema + 'plugin.schema.json', ...plugin },
      'plugins/qupilot/mcp.json': {
        $schema: schema + 'mcp.schema.json',
        mcpServers: { quspect: { type: 'stdio', command: 'node', args: ['${PLUGIN_ROOT}/qupilot-mcp.cjs', 'codex'] } },
      },
    }
  },
  source(run, market) {
    const entry = run('marketplace', 'list').marketplaces.find(item => item.name === market)
    if (!entry) return
    if (entry.marketplaceSource?.sourceType !== 'local') throw new Error('The QuPilot marketplace name is already in use.')
    return entry.root
  },
  register: (run, path) => run('marketplace', 'add', path),
  unregister: (run, market) => run('marketplace', 'remove', market),
  install: (run, id) => run('add', id),
  remove: (run, id) => run('remove', id),
  installed(run, market, id) {
    return run('list', '--marketplace', market).installed.find(row => row.pluginId === id)
  },
}
