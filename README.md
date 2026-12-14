# QuPilot

[简体中文](README.zh-CN.md) · [Source](https://github.com/QuSpect/qupilot-plugin) · [Release checklist](https://github.com/QuSpect/qupilot-plugin/blob/main/RELEASING.md)

QuPilot adds QuSpect circuit diagrams, simulation, measurement charts and optimization to **DeepSeek Harness Web, Codex and Claude Code**. Keep your model and conversation in the client you use. Without a sign-in, the model runs open-source QuSpect on your own machine. Sign in to QuPai for the hosted QuSpect tools.

## Choose one client

Use Node.js 22.18 or later with npm and the selected client's CLI on your PATH. DSH Web also needs pnpm. The installers were tested on macOS with Node.js 24, DSH 0.3.0-rc.1 and pnpm 11, Codex CLI 0.177.4 and Claude Code 2.1.346.

**Before the first npm release**, use the [local archive](#local-archive). After an administrator publishes `@quspect/qupilot`, run the command for your client. Repeat that command to update it.

| Client | Install or update | Connect |
| --- | --- | --- |
| DSH Web | `npx @quspect/qupilot@latest install dsh` | Start `dsh web` and open **QuPilot** next to the composer |
| Codex | `npx @quspect/qupilot@latest install codex` | In your terminal run `npx @quspect/qupilot@latest login codex` |
| Claude Code | `npx @quspect/qupilot@latest install claude` | In your terminal run `npx @quspect/qupilot@latest login claude` |

**DSH Web.** Stop Web before changing its profile from a terminal. The original `install` command still defaults to DSH. You can also add `@quspect/qupilot` in **Plugins → Add plugin** and select **Enable now**. If migrating from `@quspect/dsh-quspect` or `@qupai/dsh-qupilot`, keep its local archive at the original path. After npm publication, run `npx @quspect/qupilot@latest migrate dsh` once. This retains the existing DSH grant and attempts to restore the old package if migration fails.

**Codex and Claude Code.** The installer registers a local marketplace through the selected client's plugin manager and enables `qupilot@quspect-local`. The plugin files live under `~/.qupilot/marketplaces/<client>` independently of the npx cache. Keep that directory in place. Start a new session after installing or signing in. Use a workspace you trust and follow the client's normal plugin and MCP approval prompts. The client must be able to launch `node`. Each plugin provides seven skills and one MCP server named `quspect`.

## Use it without signing in

QuPilot works with no QuPai account. Signed out, the model follows the `sandbox-sdk` skill: it writes the circuit as a Python script, runs the open-source [`quspect`](https://pypi.org/project/quspect/) package on your machine and reports the script's output. Nothing is sent to QuPai.

- You need Python 3.10 or later, and a client that is allowed to run code in your workspace. With `uv` installed nothing is added to your environment; otherwise the model installs `quspect` with pip.
- A local run saves its diagram and distribution as SVG files in the workspace. DSH draws cards, and Codex and Claude Code write preview pages, only for the hosted tools.
- Signing in adds the 22 hosted tools. It is never required for a calculation your machine can do.

## Sign in and disconnect

Open the [QuPai device page](https://qupai.quspect.com/device), sign in and enter the short code shown by the DSH account panel or your terminal. Confirm the application name **QuPilot for DSH**, **QuPilot for Codex** or **QuPilot for Claude Code**. Never share passwords, keys or device codes in chat.

| Action | DSH conversation | Codex terminal | Claude Code terminal |
| --- | --- | --- | --- |
| Authorize | `/qupilot login` | `npx @quspect/qupilot@latest login codex` | `npx @quspect/qupilot@latest login claude` |
| Reuse QuPai CLI sign-in | `/qupilot login cli` | `npx @quspect/qupilot@latest login codex --cli` | `npx @quspect/qupilot@latest login claude --cli` |
| Check available tools | `/qupilot status` | `npx @quspect/qupilot@latest status codex` | `npx @quspect/qupilot@latest status claude` |
| Disconnect locally | `/qupilot logout` | `npx @quspect/qupilot@latest logout codex` | `npx @quspect/qupilot@latest logout claude` |

Each client connects separately. CLI reuse requires an existing QuPai CLI browser sign-in and stores only its fingerprint. Relink after changing the CLI account. If only `qupilot_status` appears in a native client, QuPai is not connected and local runs still work. For the hosted tools, check status in the terminal, then reload the plugin or start a new session.

**A key for servers and shared hosts.** Where nobody can approve in a browser, set `QUPAI_API_KEY` in the environment the client starts in. Make the key in the QuPai web app under **Settings › API keys**, where its secret is shown once. A sign-in made in the client comes first. The key is refused when `QUPAI_SERVER` names another QuPai platform. `logout` does not remove it: unset the variable and restart the client.

## Try it

> Draw a Bell circuit and simulate 1,024 computational-basis measurements with seed 7. Show the diagram and distribution first, then explain the result in one sentence.

> Add an X gate to q0 just before measurement. Keep the other settings. Redraw, resample and compare.

On an ideal simulator only 00 and 11 appear initially. After the X gate, the two bits always differ. Counts in one basis alone cannot establish entanglement.

DSH Web shows both cards above the final interpretation, including on replay when the recorded results are present. Codex and Claude Code receive paths to local, offline `preview.html` pages in `~/.qupilot/results/`. QuPilot asks the model to put the preview links before the explanation. Open the pages in a browser for zoom, counts, empirical frequencies, log scale, error bars and downloads. Keep the export files beside each page.

## Data and responsibilities

- The selected client controls the model, tools and conversation. QuPilot sends tool inputs to `https://qupai.quspect.com/mcp/quspect` and returns results to the client. It makes no QuPai model calls and starts no QuPai sandbox or hardware job. Model usage and hosted simulation follow their respective account policies.
- A local run stays on your machine: QuPilot sends nothing to QuPai while signed out.
- The QuPai browser flow issues a personal key. Its server-side permissions can extend beyond QuSpect. DSH saves its grant in its credential store and can read the member display name for the account panel. Codex and Claude Code store separate grants in `~/.qupilot/accounts/{codex,claude}.json` under the OS user account. On POSIX the files are private (0600) in private directories (0700). Protect this directory. Local logout leaves other clients and the QuPai CLI signed in. Revoke issued keys in QuPai account settings.
- Conversation history, workspaces and local results may contain circuit source and measurements. Uninstalling a plugin leaves these records and local grants in place. Log out first to remove the selected grant. Remove QuPilot through the client's plugin manager or run `dsh plugin --profile web remove @quspect/qupilot`, `codex plugin remove qupilot@quspect-local` or `claude plugin uninstall qupilot@quspect-local --scope user`.
- Seven skills cover the circuit API, recipes, variational methods, an index of 74 algorithms, binary optimization, Max-Cut and local SDK examples. QuPilot recognizes 22 reviewed QuSpect tools. Availability depends on the service and grant. Hosted sampling and variational optimization support up to six qubits. Local SDK examples require a separate Python environment.

## Local archive

If you already have `quspect-qupilot-0.1.1.tgz`, skip the build. To create it from the repository root, run

```sh
npm ci --ignore-scripts
npm test
npm pack
```

From the directory containing the archive, choose one of the following groups. Use a clean profile when testing a preview. The local archive still needs npm dependencies. Keep the archive in place for reinstallations.

```sh
archive="$PWD/quspect-qupilot-0.1.1.tgz"

# DSH Web
dsh plugin --profile web add "$archive"
dsh web

# Codex
npx --yes --package="$archive" qupilot install codex
npx --yes --package="$archive" qupilot login codex

# Claude Code
npx --yes --package="$archive" qupilot install claude
npx --yes --package="$archive" qupilot login claude
```

Before publication, use `npx --yes --package="$archive" qupilot` in place of the registry launcher in any Codex or Claude Code sign-in, status or logout instructions. DSH's npx installer resolves the exact package version from the registry, so use `dsh plugin` directly for local archives.

## Repository layout

`shared/` holds QuPai device sign-in, the reviewed QuSpect catalog, result validation and chart math. `prompts/` and `skills/` are shared. `adapters/dsh/` supplies the DSH bundle, conversation cards and account panel. `adapters/codex/` and `adapters/claude/` define their own manifests and plugin-manager operations. They share a standalone stdio MCP process and local preview renderer in `adapters/native/`. The build generates `client.js` and `dist/`.

The package excludes the QuPai account service, remote MCP implementation and QuSpect SDK implementation. Building and unit testing require no private repositories, account or model. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
