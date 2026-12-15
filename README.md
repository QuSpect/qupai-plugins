# QuPai plugins

Plugins that bring [QuPai](https://qupai.quspect.com) tools to the AI app you already use. Each one is separate: install only what you need.

| Plugin | What it is for | Works in |
| --- | --- | --- |
| [QuPilot](plugins/qupilot) | Quantum circuit design, simulation and optimization with QuSpect | DeepSeek Harness Web, Codex, Claude Code |

## Install QuPilot

You need Node.js 22.18 or later. Run the command for your app, and run it again to update.

```sh
npx @quspect/qupilot@latest install claude   # Claude Code
npx @quspect/qupilot@latest install codex    # Codex
npx @quspect/qupilot@latest install dsh      # DeepSeek Harness Web
```

The [QuPilot guide](plugins/qupilot#readme) covers signing in, examples, limits and privacy.

## How this repository is organized

Each folder in `plugins/` is one plugin with its own version, tests, release guide and license file. A plugin with an npm package has its `package.json` there. Updating one plugin does not release the others.

| Path | Contents |
| --- | --- |
| `plugins/<name>/` | One plugin |
| `.github/workflows/check.yml` | Builds, tests and packs each npm plugin on every pull request |
| `.github/workflows/npm.yml` | Publishes one plugin to npm from its tag, `<name>-v<version>`, when a maintainer starts it |

To add an npm plugin, create `plugins/<name>/` with a `package.json` whose `test` script runs its tests and whose `repository.directory` names the folder, then add `<name>` to the list in `check.yml`.

## License

Each plugin carries its own license. QuPilot and the files at the root of this repository are under the [Apache License 2.0](LICENSE). QuPilot, QuSpect, QuPai and the orbit mark are names and marks of Quspect, and the license does not grant the right to use them.
