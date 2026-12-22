# Releasing QuPilot

`@quspect/qupilot` has been on npm since 0.1.1. One reviewed archive serves DSH Web, Codex and Claude Code. Pushing a release tag publishes the package from GitHub; a push to a branch publishes nothing. Run the commands below in this folder, `plugins/qupilot`. The examples below use 0.1.16.

## 1. Build and inspect the candidate

Use a clean checkout of the intended commit with Node.js 24 and npm 11. For each release update `package.json`, the lockfile root entry and the example tarball names in this file and both READMEs, then tag the merged commit `qupilot-v<version>` (releases up to 0.1.3 used `v<version>`). Keep `README.md` the only file in this folder whose name starts with `README`: npm shows one of them as the package page and picked the Chinese one when both were there.

```sh
npm ci --ignore-scripts
npm test
npm pack
tar -tzf quspect-qupilot-0.1.16.tgz
shasum -a 256 quspect-qupilot-0.1.16.tgz
```

The build creates `client.js` for DSH, `dist/qupilot-mcp.cjs` for the other two clients and `dist/THIRD-PARTY-NOTICES.txt` for bundled dependencies. Verify the CLI, three adapters, shared modules, DSH metadata, detail page and icon, prompts, eight skills, 74 algorithm notes, documentation, license and notices. Exclude private server or SDK implementations, credentials, machine paths, test output and development dependencies.

## 2. Test the exact archive

Use a disposable OS user or independent test homes for all three clients. Run from the archive directory. Use a separate trusted test workspace for client sessions. Signing in, using a model and running tools may consume account resources.

```sh
archive="$PWD/quspect-qupilot-0.1.16.tgz"
dsh plugin --profile web add "$archive"
dsh web --dump-config
npx --yes --package="$archive" qupilot install codex
npx --yes --package="$archive" qupilot install claude
codex plugin list --marketplace quspect-local --json
claude plugin details qupilot
claude plugin validate "$HOME/.qupilot/marketplaces/claude/plugins/qupilot" --json
```

- Verify exactly one `qupilot` and `qupilot-skills` in DSH. Both native plugins should be enabled under `qupilot@quspect-local` with eight skills and one `quspect` MCP server. Check a repeat install and a restart without the npx cache.
- Check the signed-out state: ask for a Bell circuit with 1,024 shots and confirm a local QuSpect run with no request to QuPai, shown by `show_result` as cards in DSH and as preview pages in the other two clients. Repeat it signed in: the run stays local. Then check `QUPAI_API_KEY`, browser approval with the matching client label and tool discovery. Use the DSH panel or run `npx --yes --package="$archive" qupilot login codex` and repeat for `claude`. Inspect `status` without copying keys or approval codes into chat or logs.
- Run the Bell and Bell-plus-X examples from [README.md](README.md) in each client. DSH should show cards above the final text on initial display and replay. Open the two native previews offline. Verify counts, frequency denominator, error bars, zoom and exports.
- With an account that has a vendor key saved in QuPai, ask which real chips are online and which is best for a 5-qubit GHZ circuit. Compare `live_chips` with QuPai's own device list. The ranking must run on this machine and appear as a card in DSH and as a page in the other two clients.
- Disconnect one client. Confirm that further calls require sign-in there and that other sessions remain connected. Revoke test keys through QuPai when done.
- Test the DSH migration separately with an old local preview and its archive. Keep the original archive available for rollback.

## 3. Publish from GitHub

Pushing the tag publishes the plugin. Nobody types a one-time code.

1. Tag the merged commit and push the tag:

   ```sh
   git tag -a qupilot-v0.1.16 -m "QuPilot 0.1.16" <merge commit>
   git push origin qupilot-v0.1.16
   ```

2. `npm.yml` starts by itself. It checks that the tag is on `main` and matches `package.json`, then builds, tests, packs and publishes. A stable version goes to the `latest` tag and a version such as `0.1.16-beta.1` goes to `beta`. A version npm already has is left alone.

To rehearse a release without uploading, start the workflow by hand under **Actions › npm › Run workflow**, enter the tag and keep **dry run** checked.

The workflow stores no npm token. npm accepts it because `@quspect/qupilot` names this repository and `npm.yml` as its trusted publisher. An owner of the npm organization sets that up once, signed in with two-factor authentication, with Node.js 24.15 or later:

```sh
npx -y npm@12.2.3 trust github @quspect/qupilot --file npm.yml --repo QuSpect/qupai-plugins --allow-publish --registry https://registry.npmjs.org
```

npm drops a new setup that no publish has used within two days, so run it shortly before the first release that needs it. Renaming the repository or the workflow file means setting it up again. Anyone who can push a tag to this repository can publish what is on `main`, so keep write access to the people who release.

### Publish by hand

Use this when the workflow cannot run. Confirm access to `@quspect` with `npm whoami --registry https://registry.npmjs.org` in the administrator's terminal. Verify the chosen version is unpublished and the release owner approves public distribution. Match the SHA-256 digest to the tested candidate. Never share a one-time code or commit an npm token.

For a stable release, the administrator runs this in an interactive terminal, where npm can ask for the one-time code:

```sh
npm publish ./quspect-qupilot-0.1.16.tgz --access public --tag latest --registry https://registry.npmjs.org
```

Name the registry explicitly: a machine whose default registry is a mirror cannot publish. The registry lists a new version a few minutes after the command returns, and serves its archive a few minutes after that.

For a beta, use a prerelease version such as `0.1.16-beta.1` and the `beta` tag together. See [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/) and [distribution tags](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/).

## 4. Verify registry installation

In new test profiles with no local preview installed, run

```sh
npm view @quspect/qupilot@0.1.16 version dist.integrity bin
npx @quspect/qupilot@0.1.16 --version
npx @quspect/qupilot@latest install dsh
npx @quspect/qupilot@latest install codex
npx @quspect/qupilot@latest install claude
```

Confirm DSH saved a registry dependency, the two local marketplaces each reference the tested release, and all three clients pass the checks above. Publish a new patch version for corrections.
