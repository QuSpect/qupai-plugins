# Releasing QuPilot

The first npm version of `@quspect/qupilot` is **0.1.0**. An npm administrator publishes one reviewed archive for DSH Web, Codex and Claude Code. A Git push or tag does not publish this package.

## 1. Build and inspect the candidate

Use a clean checkout of the intended commit with Node.js 24 and npm 11. For later releases update both package manifests, the lockfile root entry and the example tarball names.

```sh
npm ci --ignore-scripts
npm test
npm pack
tar -tzf quspect-qupilot-0.1.0.tgz
shasum -a 256 quspect-qupilot-0.1.0.tgz
```

The build creates `client.js` for DSH, `dist/qupilot-mcp.cjs` for the other two clients and `dist/THIRD-PARTY-NOTICES.txt` for bundled dependencies. Verify the CLI, three adapters, shared modules, DSH metadata and icon, prompts, seven skills, 74 algorithm notes, documentation, license and notices. Exclude private server or SDK implementations, credentials, machine paths, test output and development dependencies.

## 2. Test the exact archive

Use a disposable OS user or independent test homes for all three clients. Run from the archive directory. Use a separate trusted test workspace for client sessions. Signing in, using a model and running tools may consume account resources.

```sh
archive="$PWD/quspect-qupilot-0.1.0.tgz"
dsh plugin --profile web add "$archive"
dsh web --dump-config
npx --yes --package="$archive" qupilot install codex
npx --yes --package="$archive" qupilot install claude
codex plugin list --marketplace quspect-local --json
claude plugin details qupilot
claude plugin validate "$HOME/.qupilot/marketplaces/claude/plugins/qupilot" --json
```

- Verify exactly one `qupilot` and `qupilot-skills` in DSH. Both native plugins should be enabled under `qupilot@quspect-local` with seven skills and one `quspect` MCP server. Check a repeat install and a restart without the npx cache.
- Check the signed-out state: ask for a Bell circuit with 1,024 shots and confirm a local QuSpect run with no request to QuPai. Then check `QUPAI_API_KEY`, browser approval with the matching client label and tool discovery. Use the DSH panel or run `npx --yes --package="$archive" qupilot login codex` and repeat for `claude`. Inspect `status` without copying keys or approval codes into chat or logs.
- Run the Bell and Bell-plus-X examples from [README.md](README.md) in each client. DSH should show cards above the final text on initial display and replay. Open the two native previews offline. Verify counts, frequency denominator, error bars, zoom and exports.
- Disconnect one client. Confirm that further calls require sign-in there and that other sessions remain connected. Revoke test keys through QuPai when done.
- Test the DSH migration separately with an old local preview and its archive. Keep the original archive available for rollback.

## 3. Publish manually

Confirm access to `@quspect` with `npm whoami` in the administrator's terminal. Verify the chosen version is unpublished and the release owner approves public distribution. Match the SHA-256 digest to the tested candidate. Never share a one-time code or commit an npm token.

For the initial stable release, the administrator runs

```sh
npm publish ./quspect-qupilot-0.1.0.tgz --access public --tag latest
```

For a later beta, use a prerelease version such as `0.1.1-beta.1` and the `beta` tag together. See [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/) and [distribution tags](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/).

## 4. Verify registry installation

In new test profiles with no local preview installed, run

```sh
npm view @quspect/qupilot@0.1.0 version dist.integrity bin
npx @quspect/qupilot@0.1.0 --version
npx @quspect/qupilot@latest install dsh
npx @quspect/qupilot@latest install codex
npx @quspect/qupilot@latest install claude
```

Confirm DSH saved a registry dependency, the two local marketplaces each reference the tested release, and all three clients pass the checks above. Publish a new patch version for corrections.
