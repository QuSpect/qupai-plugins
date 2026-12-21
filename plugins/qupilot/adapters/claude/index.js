// Claude Code uses a dot-prefixed manifest and its own MCP root token.
export const claude = {
  id: 'claude',
  guidance: 'Use the qupilot plugin skills and the QuSpect MCP tools available in Claude Code. Run locally as the sandbox-sdk skill describes and draw the saved files with show_result. When qupilot_status is listed, QuPai is not connected and the hosted tools are absent. Match the tool suffix when the client prefixes its name. Give the local preview paths before the interpretation. Never paste SVG, HTML, or a second plot in the terminal.',
  files({ market, plugin }) {
    return {
      '.claude-plugin/marketplace.json': {
        name: market, owner: { name: 'QuSpect' },
        plugins: [{ name: plugin.name, description: plugin.description, source: './plugins/qupilot' }],
      },
      'plugins/qupilot/.claude-plugin/plugin.json': plugin,
      'plugins/qupilot/.mcp.json': {
        mcpServers: { quspect: {
          type: 'stdio', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/qupilot-mcp.cjs', 'claude'],
        } },
      },
    }
  },
  source(run, market) {
    const entry = run('marketplace', 'list').find(item => item.name === market)
    if (!entry) return
    if (entry.source !== 'directory') throw new Error('The QuPilot marketplace name is already in use.')
    return entry.path
  },
  register: (run, path) => run('marketplace', 'add', path, '--scope', 'user'),
  unregister: (run, market) => run('marketplace', 'remove', market, '--scope', 'user'),
  install: (run, id, prior) => run(prior ? 'update' : 'install', id, '--scope', 'user'),
  remove: (run, id) => run('uninstall', id, '--scope', 'user'),
  installed(run, market, id) {
    return run('list').find(row => row.id === id && row.scope === 'user')
  },
}
