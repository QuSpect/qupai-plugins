# QuPilot

[![npm](https://img.shields.io/npm/v/%40quspect%2Fqupilot)](https://www.npmjs.com/package/@quspect/qupilot)
[![License](https://img.shields.io/badge/license-Apache--2.0-green)](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/LICENSE)

[简体中文](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/docs/README.zh-CN.md) · [Source](https://github.com/QuSpect/qupai-plugins/tree/main/plugins/qupilot) · [Changelog](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/CHANGELOG.md) · [Release checklist](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/RELEASING.md)

QuPilot brings quantum circuit design, simulation and optimization with [QuSpect](https://pypi.org/project/quspect/) to **DeepSeek Harness (DSH) Web, Codex and Claude Code**. You keep the model and the conversation of the client you already use.

- **Runs on your machine first.** The model writes QuSpect code and runs the open-source SDK on your own computer, signed in or not. No account is needed.
- **QuPai for what your machine cannot do.** A QuPai sign-in adds the real chips as they are now (online, queue, calibration), and 24 reviewed QuSpect tools: emulation of an example chip with typical error rates, the way to a run on a real processor, and drawing, sampling, compilation and optimization for a machine that cannot run Python.
- **Skills for the model.** Eight skills cover the circuit API, standard circuits, VQE and QAOA, QUBO and Ising models, Max-Cut, local SDK use, choosing and using a real chip, and an index of 74 quantum algorithms.
- **Results you can read.** Local and hosted runs look the same: circuit and measurement cards in the DSH conversation, offline preview pages in Codex and Claude Code.

<p align="center">
  <img src="https://raw.githubusercontent.com/QuSpect/qupai-plugins/main/docs/assets/qupilot-showcase.png" width="100%" alt="Four results from the QuSpect SDK: a Grover search circuit that finds the marked state in 93.2% of shots, a GHZ state with and without noise, the H2 energy curve by VQE, and a Max-Cut solution on 8 nodes">
</p>

<p align="center"><sub>Real results from the open-source QuSpect SDK. <a href="https://github.com/QuSpect/qupai-plugins/tree/main/plugins/qupilot/scripts/preview">How the picture is made.</a></sub></p>

## Requirements

- Node.js 22.18 or later with npm, and the command-line tool of the client you choose on your `PATH`. DSH Web also needs pnpm.
- For local runs: Python 3.10 or later, and a client that is allowed to run code in your workspace.
- Tested on macOS with Node.js 24, DSH 0.3.0-rc.1, pnpm 11, Codex CLI 0.177.4 and Claude Code 2.1.346.

## Install

Run the command for your client. Run it again to update.

| Client | Install or update |
| --- | --- |
| DSH Web | `npx @quspect/qupilot@latest install dsh` |
| Codex | `npx @quspect/qupilot@latest install codex` |
| Claude Code | `npx @quspect/qupilot@latest install claude` |

**DSH Web.** Stop Web before changing its profile from a terminal. `install` without a client name also means DSH. You can instead add `@quspect/qupilot` under **Plugins → Add plugin** and select **Enable now**. Then start `dsh web` and open **QuPilot** next to the composer.

**Codex and Claude Code.** The installer registers a local marketplace through the client's own plugin manager and enables `qupilot@quspect-local`. The plugin files live in `~/.qupilot/marketplaces/<client>`, independent of the npx cache, so keep that directory. The client must be able to launch `node`. Start a new session after installing, in a workspace you trust, and follow the client's usual plugin and MCP approval prompts. Each plugin provides eight skills and one MCP server named `quspect`.

**Migrating a DSH preview.** If you installed `@quspect/dsh-quspect` or `@qupai/dsh-qupilot` from a local archive, keep that archive at its original path and run `npx @quspect/qupilot@latest migrate dsh` once. It keeps the existing DSH sign-in and tries to restore the old package if the migration fails.

## Try it

Signed in to QuPai, ask one of these. No quantum background is needed. In DeepSeek Harness they are also in the **QuPilot** panel: click one and it goes into the message box.

| Ask | Your computer alone | With QuPai |
| --- | --- | --- |
| 5 quantum coins are linked so that they always land the same way. How often would today’s quantum computers get that wrong? | Never: it can only play a perfect quantum computer | About 1 time in 10 on an example chip, with every wrong result shown |
| Hide the secret code 10110 and let a quantum computer find it in one try. How often would today’s chips get it right? | Always | About 9 times in 10 on an example chip, depending on how the circuit is built |
| Which real quantum computers can I use right now, and how long is the wait? | It cannot know | The chips online now, with their queues. Needs your own key for a chip vendor, saved in QuPai |

The first two answers show a perfect computer and the chip side by side, a hundred dots each, with the wrong runs in red. The chip is an example of 16 qubits, made up with error rates that are typical today. It is not a real device, and no vendor's chip is used or described.

For a circuit of your own, on your machine and with no sign-in:

> Draw a Bell circuit and simulate 1,024 computational-basis measurements with seed 7. Show the diagram and distribution first, then explain the result in one sentence.

> Add an X gate to q0 just before measurement. Keep the other settings. Redraw, resample and compare.

On an ideal simulator only 00 and 11 appear at first. After the X gate the two bits always differ. Counts in one basis alone cannot establish entanglement.

Signed in, see what a chip's errors do to a circuit before you spend a hardware run on it:

> Run a 5-qubit GHZ circuit on the emulated example chip with 4,000 shots and seed 7, beside the ideal result. Which of the chip's errors costs the most? Then run a noise series and extrapolate to zero noise.

The model emulates the circuit on the example chip beside the ideal result, repeats the run with one kind of error improved at a time (CZ, readout, coherence), and scales the chip's noise up to extrapolate back to none. Every one of these is a simulation: a card names the example chip, and says **Noise changed** with what was changed on any run whose noise was scaled or overridden. Changing the noise needs a QuPai whose QuSpect tools are 0.15.0 or later; on an earlier one the emulator runs the chip as it is only.

Signed in, with your own key for a chip vendor saved in QuPai, find the chip for a circuit:

> Which real chips are online now, and which one is best for a 5-qubit GHZ circuit?

The model reads the chips and the candidates' calibration through QuPai, then compiles the circuit for each of them on your machine and ranks them by estimated fidelity, with the queue beside it. It only reads: no job is started and nothing is charged. See [Choose a real chip](#choose-a-real-chip).

## Run on your machine

QuPilot needs no QuPai account, and a calculation your machine can do stays on it whether you are signed in or not. The model follows the `sandbox-sdk` skill: it writes the circuit as a Python script, runs the open-source [`quspect`](https://pypi.org/project/quspect/) package on your machine and reports the script's output. Nothing is sent to QuPai.

- With `uv` installed, nothing is added to your Python environment. Otherwise the model installs `quspect` with pip.
- A local run saves its diagram as an SVG file and its counts as a JSON file in the workspace. The `show_result` tool reads them and shows the same cards or pages as a hosted run, marked **Local run**. It runs on your machine and needs no sign-in.
- The model turns to QuPai's tools in four cases: to see the real chips as they are now, to emulate a chip's errors, to prepare a run on a real chip, and when your machine cannot run the calculation. You can also ask for QuPai by name.

## Connect to QuPai

Signing in adds the hosted tools. There are four ways to connect, and each client connects separately.

### Sign in through the browser

Start the sign-in from the client. The QuPai page opens in your browser: check that it names **QuPilot for DSH**, **QuPilot for Codex** or **QuPilot for Claude Code**, and press **Authorize**. There is no code to type, and the page says when QuPilot is connected.

| Action | DSH conversation | Codex terminal | Claude Code terminal |
| --- | --- | --- | --- |
| Sign in | `/qupilot login` | `npx @quspect/qupilot@latest login codex` | `npx @quspect/qupilot@latest login claude` |
| Check the connection | `/qupilot status` | `npx @quspect/qupilot@latest status codex` | `npx @quspect/qupilot@latest status claude` |
| Disconnect locally | `/qupilot logout` | `npx @quspect/qupilot@latest logout codex` | `npx @quspect/qupilot@latest logout claude` |

Authorize sends the browser back to the computer it runs on. Where the client runs on another computer (over SSH, in a container, or DSH opened at another machine's address), enter a short code on the [QuPai device page](https://qupai.quspect.com/device) instead. The DSH panel or the terminal shows it. In DSH, **Use a code instead** switches to it.

Never share a password, key or code in chat.

### Reuse a QuPai CLI sign-in

If the `qupai` command is already signed in through the browser on this machine, choose **Use QuPai CLI** in the DSH panel, run `/qupilot login cli`, or add `--cli` to the terminal `login` command. QuPilot stores only a fingerprint of that sign-in. Connect again after changing the CLI account.

### Use an API key on a server or shared host

Where nobody can approve in a browser, set `QUPAI_API_KEY` in the environment the client starts in. Make the key in the QuPai web app under **Settings › API keys**, where its secret is shown once.

- A sign-in made in the client comes first.
- The key is refused when `QUPAI_SERVER` names another QuPai platform.
- `logout` does not remove it. Unset the variable and restart the client.

### Sign in through the platform that runs DSH for you

Where a platform embeds DSH with QuPilot and is a QuPai sign-in partner, the account panel shows **Sign in with** the platform's name. Press it, then press **Authorize** on the QuPai page that opens. There is no code to type. Closing that page or pressing **Cancel** leaves QuPilot signed out.

The platform sets this up in the environment of each user's DSH instance:

| Variable | Value |
| --- | --- |
| `QUPILOT_SSO_URL` | The platform's ticket endpoint: `https`, or `http` on the same machine |
| `QUPILOT_SSO_TOKEN` | A secret that tells the endpoint which user this instance belongs to |
| `QUPILOT_SSO_NAME` | The platform's name on the button, up to 40 characters. Optional |

- QuPilot sends `POST` with `Authorization: Bearer <QUPILOT_SSO_TOKEN>` and `{"code": "BCDF-GHJK"}`. The endpoint answers `{"ticket": "<JWT>"}`: a QuPai partner ticket for that user, with the code as its `sign_in_code`.
- **Run one DSH instance for each user.** An instance keeps one QuPai connection, so people who share an instance would share one QuPai account.
- The endpoint identifies the user by the token only, and signs only codes that come from that user's own instance. Whoever holds the request behind a code receives the key.
- QuPai must first register the platform as a sign-in partner, with the public key that verifies its tickets.
- This works in DSH only. Codex and Claude Code use the other ways.

## What you see

| | What a local or a hosted run shows |
| --- | --- |
| DSH Web | A circuit card and a measurement card above the final answer, also when a saved conversation is reopened |
| Codex and Claude Code | Offline `preview.html` pages in `~/.qupilot/results/`, with the SVG, the source, QASM and QSAL where the tool returns them, and the sampling CSV and JSON beside them |

An emulated chip is shown beside a perfect computer when the circuit has a clear right answer: how many of the runs each got right, out of a hundred. Right means an outcome the perfect computer gives too, or its one likely answer. For this QuPai also samples the circuit without noise, once for each circuit. A result spread over many outcomes has no such comparison.

A local run is marked **Local run** with the version of QuSpect that made it, and its files also stay in your workspace.

<p align="center">
  <img src="https://raw.githubusercontent.com/QuSpect/qupai-plugins/main/docs/assets/qupilot-circuit.png" width="49%" alt="QuPilot's result page for a Bell circuit: the circuit diagram with zoom controls and exports">
  <img src="https://raw.githubusercontent.com/QuSpect/qupai-plugins/main/docs/assets/qupilot-distribution.png" width="49%" alt="QuPilot's result page for 1,024 measurements of the Bell circuit: counts and frequencies for the states 00 and 11">
</p>

<p align="center"><sub>Result pages for a Bell circuit and 1,024 measurements of it.</sub></p>

The preview pages offer zoom, counts, empirical frequencies, a log scale, error bars and downloads. Keep the exported files beside each page.

If only `qupilot_status` and `show_result` are listed in Codex or Claude Code, QuPai is not connected and local runs still work. For the hosted tools, check the connection in the terminal, then reload the plugin or start a new session.

## Choose a real chip

Two tools read real chips. `live_chips` lists the chips you can reach: online or not, qubits, tasks waiting and the vendor's estimate of the wait. `chip_calibration` saves the calibration of up to eight of them as JSON files on your machine. QuPai reads the vendors with the keys you saved there (LogicQubit, BAQIS Quafu-SQC, Origin Quantum, Tianyan), so a vendor without your key is named as such and not read. Save a key in QuPai or on the **Run on hardware** card, never in chat.

The ranking is a calculation, so it runs on your machine. `chip_calibration` saves the script `rank_chips.py` of the `real-chips` skill beside the calibrations: it compiles the circuit on the best-calibrated regions of each chip and multiplies the published gate and readout fidelities. `show_result` draws the ranking as a card in DSH and as a page in Codex and Claude Code. DSH also draws `live_chips` as a card.

A vendor's calibration can be months old. The table gives its date and age, marks one from more than a week before it was read, and places that chip below the online chips with a recent one. Where a vendor gives no date, it says so.

The estimate compares chips. It leaves out decay while a qubit waits, so a deep circuit does worse on the chip.

## Run on hardware

In DeepSeek Harness, signed in to QuPai, a finished ideal sampling has **Run on hardware** under the answer, whether it ran on your machine or on QuPai, and so does an emulated chip of up to six qubits. A local run stays on your machine until you press it. Up to six qubits, QuPai then simulates the same circuit once and goes on only if it gets the counts on your card. A wider circuit is not simulated again: QuPai records your counts and compiles the circuit in a sandbox, which can take a minute or two. The model cannot press it, and no tool starts a hardware job.

1. **Choose a vendor.** The list is the vendors your QuPai organization offers, each with whether your key is saved.
2. **Enter your own API key**, once for each vendor. QuPilot provides no key. The card links to the page where the vendor issues one. The key is encrypted in your browser before it is sent, QuPai stores it encrypted, and only its last 4 characters are shown again.
3. **Choose a device and the shots**, then **Preview compilation**. QuPai compiles the circuit for that device and shows the physical qubits it would use. Nothing is sent yet.
4. **Confirm.** QuPai sends one task to the vendor on your own account there, follows it, and the card shows the counts beside the simulation with the total variation distance and the classical fidelity. **Stop** asks the vendor to cancel, where the vendor takes that.
5. **The model reads the result.** While DeepSeek Harness runs, a background job of the conversation follows the task. When it ends, the conversation shows one line saying so and the model compares the counts with the simulation: no message is sent in your name. If the task ended while DeepSeek Harness was not running, the same happens when you next open the conversation. Stopping that background job only stops the following; **Stop** under the answer is what asks the vendor to cancel.

You may leave the page while a task is queued: QuPai follows it and the result is shown under the answer when you return in the same browser. The run is also kept in your QuPai account, outside the list of your conversations there. What the vendor charges for a task is between you and the vendor. Circuits of up to 64 qubits, as far as the device has them, with every qubit measured at the end.

## Limits

- The hosted tools are simulation, the device emulator too: its chip is a made-up example with typical error rates, so its results say nothing about any vendor's chip. QuPilot's tools start no hardware job. A run on a real quantum processor is yours to start: in DeepSeek Harness with [Run on hardware](#run-on-hardware), or on LogicQubit's chips with a script on your machine, within a chip session you open in QuPai (the `real-chips` skill).
- Hosted sampling supports up to 20 qubits (11 for exact density-matrix noise) and the variational tools up to 23, each call within 35 seconds. A local run is limited by your machine's memory and time.
- QuPilot recognizes 24 reviewed QuSpect tools, and adds two that read the vendors' chips. Which of them are available depends on the service and on your access.

## Data and privacy

- **Your client stays in charge.** The client you chose controls the model, the tools and the conversation. QuPilot makes no QuPai model calls and starts no QuPai sandbox.
- **A local run stays on your machine.** It sends nothing to QuPai, signed in or not. `show_result` reads only the files it is given.
- **Hosted tool inputs go to QuPai only.** QuPilot sends them to `https://qupai.quspect.com/mcp/quspect` and returns the results to your client. `live_chips` and `chip_calibration` ask the same host for the vendors' chips. Your circuit is not part of those requests, and your vendor keys stay in QuPai. Model usage and hosted simulation each follow their own account's policy.
- **The sign-in is a personal key.** The browser flow issues one, and its permissions on the server can extend beyond QuSpect. DSH keeps it in its credential store and can read your display name for the account panel. Codex and Claude Code keep separate files in `~/.qupilot/accounts/`, private to your user account on POSIX systems (files 0600, directories 0700). Protect that directory.
- **Disconnecting is local.** It leaves other clients and the QuPai CLI signed in. Revoke a key in QuPai under Settings › API keys.
- **Records stay on disk.** Conversations, workspaces and local results can contain circuit source and measurements.

## Uninstall

Disconnect first to remove the stored sign-in, then remove the plugin through the client's plugin manager or with:

```sh
dsh plugin --profile web remove @quspect/qupilot
codex plugin remove qupilot@quspect-local
claude plugin uninstall qupilot@quspect-local --scope user
```

Uninstalling leaves conversations, results and other clients' sign-ins in place.

## Development

Building and testing need no private repository, account or model.

```sh
npm ci --ignore-scripts
npm test
npm pack
```

`npm pack` builds `client.js` for DSH and `dist/` for Codex and Claude Code, and writes `quspect-qupilot-0.1.19.tgz`. To try that archive before a release:

```sh
archive="$PWD/quspect-qupilot-0.1.19.tgz"

# DSH Web, in a clean profile
dsh plugin --profile web add "$archive"
dsh web

# Codex or Claude Code
npx --yes --package="$archive" qupilot install codex
npx --yes --package="$archive" qupilot login codex
```

Use `npx --yes --package="$archive" qupilot` in place of `npx @quspect/qupilot@latest` for `status` and `logout` too. DSH can also install from GitHub: `dsh plugin --profile web add "github:QuSpect/qupai-plugins#path:/plugins/qupilot"`. The repository holds several plugins, so the address must name the folder. DSH then builds the package itself and asks you to allow the build script.

| Path | Contents |
| --- | --- |
| `shared/` | QuPai sign-in, the reviewed QuSpect tool list, the local result tool, result validation and chart math |
| `prompts/`, `skills/` | The guidance and the eight skills, shared by all clients |
| `adapters/dsh/` | The DSH plugin: tool loader, conversation cards and account panel |
| `adapters/codex/`, `adapters/claude/` | Each client's manifest and plugin-manager operations |
| `adapters/native/` | The local MCP process and preview pages that Codex and Claude Code share |
| `test/` | Unit tests, run with `npm test` |

The package contains no QuPai account service, no remote MCP implementation and no QuSpect SDK code. Releases follow the [release checklist](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/RELEASING.md).

## License

QuPilot is licensed under the [Apache License 2.0](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/LICENSE). See [NOTICE](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/NOTICE) for attributions. The bundled local MCP process includes third-party components, whose licenses are distributed with it in `THIRD-PARTY-NOTICES.txt`.

QuPilot, QuSpect, QuPai and the orbit mark are names and marks of Quspect. The license does not grant the right to use them.
