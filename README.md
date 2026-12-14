# QuPilot for DeepSeek Harness

[简体中文](README.zh-CN.md) · [Source](https://github.com/QuSpect/qupilot-plugin) · [Release checklist](https://github.com/QuSpect/qupilot-plugin/blob/main/RELEASING.md)

QuPilot adds quantum computing to standard DSH Web conversations. Keep your preferred DSH model and sign in with QuPai to run QuSpect simulations. The plugin displays the circuit and measurement charts above the final interpretation.

## Install

Use DeepSeek Harness Web with Node.js and a working pnpm setup. Tested on macOS with DSH 0.3.0-rc.1, Node.js 24 and pnpm 11. Stop DSH Web before changing its profile from the terminal.

Until the first npm release (0.1.0), follow the [local build instructions](#local-build). Once an administrator publishes the package, run

```sh
npx @quspect/qupilot@latest install
dsh web
```

You can also add `@quspect/qupilot` under **Plugins → Add plugin** in DSH Web and select **Enable now**. Both methods install the same package. Check for newer compatible versions in **Plugins → QuPilot** or repeat the install command.

**Migrating from a local preview.** Keep the previous tarball at its original location and stop DSH Web. Run `npx @quspect/qupilot@latest migrate` once after the npm release. This replaces one legacy archive through DSH while keeping its QuPai grant and saved QuSpect results. If the new installation fails, the command attempts to restore the previous package. A normal install refuses to add conflicting plugins.

## Connect your QuPai account

1. Open a standard conversation and click **QuPilot** next to the composer.
2. Select **Sign in to QuPai**. Open the [device page](https://qupai.quspect.com/device), sign in and enter the short code from the dialog.
3. Verify the application name **QuPilot for DSH** before approving. Return to the dialog to check your account and available tools.

If you already signed in through the browser with the QuPai CLI, **Use QuPai CLI** links that sign-in by fingerprint. Relink it if the CLI account changes. Never send passwords, device codes or keys in chat.

| Command | Action |
| --- | --- |
| `/qupilot login` | Begin browser authorization |
| `/qupilot login cli` | Link an existing QuPai CLI browser sign-in |
| `/qupilot status` | Check connectivity and available QuSpect tools |
| `/qupilot logout` | Disconnect locally while keeping the CLI sign-in |

## Try it

> Draw a Bell circuit. Simulate 1,024 measurements in the computational basis with seed 7. Explain the result in one sentence.

On an ideal simulator, expect only 00 and 11. Try adding an X gate on the first qubit before measurement. The two bits should now differ. Counts from one measurement basis alone cannot establish entanglement.

The circuit card supports zoom, SVG download, source and available QASM and QSAL exports. The sampling chart supports counts, empirical probabilities, linear and log scales, error bars and CSV export.

## What runs where

- DSH applies the QuPilot quantum instructions with the QuSpect loader. Seven skills cover the circuit API, circuit recipes, variational methods, the algorithm index, binary optimization, Max-Cut and local SDK examples. The index includes 74 algorithm references.
- QuPilot requests the tools required for the current task from a list of 22 supported names. The current QuPai service and your grant determine availability. Online sampling and variational optimization support up to six qubits. SDK examples need a separate local Python environment. This plugin performs simulations only.
- DSH stores the authorized personal key in its local credential store. The account dialog can retrieve the member display name from QuPai. Device codes and profile data stay out of model messages. Revoke issued keys in your QuPai account settings.
- Tool inputs go to `https://qupai.quspect.com/mcp/quspect`. Results go to your configured DSH model. Both accounts' usage policies apply. Session records and the workspace can contain circuit source, plots and measurements.
- To uninstall, use `/qupilot logout` if you want to disconnect, then run `dsh plugin --profile web remove @quspect/qupilot`.

## Local build

Run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm test
npm pack
dsh plugin --profile web add "$PWD/quspect-qupilot-0.1.0.tgz"
dsh web
```

Use a clean Web profile for local testing. Keep the tarball in place for reinstallations. Local archive installs require manual updates. The npx installer resolves the exact version of this package from the registry, so use the tarball directly until the version is published.

The prepack script assembles the DSH browser factory from `web/`, the shared figure data module, CSS and the orbit mark. No private repository, account or hosted model is needed to build or run the unit tests.

This repository contains the DSH plugin, prompts, skills, algorithm references, visualizations and QuPai client. The QuPai account service, hosted MCP server and QuSpect SDK are maintained separately. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for terms and attribution.
