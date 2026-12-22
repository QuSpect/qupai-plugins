# Changelog

All notable changes to QuPilot (`@quspect/qupilot`) are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org).

## 0.1.19 (2026-12-21)

### Changed

- The emulated chip is an example: made up, 16 qubits, with error rates that are typical today. It is not a real device and describes no vendor's chip. The card and the preview page say **Example chip, emulated**, the model is told to say so, and the first two questions now ask about today's chips instead of a real one. QuPai's service supplies the chip, so earlier versions of QuPilot run the same example and show its name, "Example chip, 16 qubits", under their old label.
- A run on the example chip whose noise was scaled or overridden says **Noise changed**: an example has no calibration to differ from.

### Unchanged

- `live_chips`, `chip_calibration` and **Run on hardware** still use the user's own vendor keys and those vendors' own chips.

## 0.1.18 (2026-12-21)

### Added

- **Run on hardware** is under a local run too. Since 0.1.15 the model runs circuits on the user's machine first, and those results had no button. The script now saves its circuit as OpenQASM 2.0 (`qasm`) beside the counts and the seed; the plugin turns it into circuit code when the user presses the button. Before anything is compiled, QuPai simulates that circuit with the same shots and seed, and its counts must be those on the card. With every qubit measured at the end. Nothing leaves the machine before the button is pressed.
- Circuits of more than six qubits, up to 64, can go to a real processor. As on QuPai's own page, the wide simulation is not repeated: QuPai records the counts on the card, compiles the circuit in a sandbox while the dialog waits, and shows the compiled run to confirm.
- An emulated chip's result of up to six qubits has the button as well, so a user can compare the emulation with the chip.

### Requires

- For more than six qubits, a QuPai that lets a plugin's hardware conversation start a sandbox compile. On an earlier QuPai the dialog says so, and circuits of up to six qubits work as before.

## 0.1.17 (2026-12-21)

### Added

- An emulated chip is shown beside a perfect computer: a hundred dots each, the wrong runs in red, and how many of the runs each got right. It appears on the DeepSeek Harness card and on the preview page of Codex and Claude Code when the circuit has a clear right answer, and the model begins its answer with the two numbers. For this QuPai also samples the circuit without noise, once for each circuit, shots and seed.
- Three questions that need no quantum background, whose answer needs QuPai. They are in the QuPilot panel of DeepSeek Harness, where a click puts one into the message box beside what is already written, after `login` in the terminal, and in the guides.

### Changed

- Asked what a real quantum computer would do, the model emulates a chip and answers in everyday words. Signed out, it runs the perfect version and says what a sign-in would add.

### Fixed

- The ranking of real chips ignored how old a calibration was, so a chip last calibrated months ago could be named the best. The table now gives the age, marks a calibration from more than a week before it was read, and places that chip below the online chips with a recent one. It also says when a vendor gives no date. `chip_calibration` tells the model the same, and no longer calls every calibration today's.
- A long chip name broke in the middle of a word in the ranking.

## 0.1.16 (2026-12-21)

### Added

- `live_chips` shows the real chips a signed-in user can reach, read with their own vendor keys saved in QuPai: online or not, qubits, tasks waiting and the vendor's estimate of the wait. DeepSeek Harness draws it as a card. A vendor without a key, or one that refuses it or does not answer, is named with the reason and never hides the others.
- `chip_calibration` saves the current calibration of up to eight chips as JSON files on this machine: couplers, T1, T2, and the gate, CZ and readout fidelities. Both tools only read: they start no job.
- The `real-chips` skill finds the best chip for a circuit. Its script `rank_chips.py`, which `chip_calibration` saves beside the calibrations, compiles the circuit on the best-calibrated regions of each chip and estimates the fidelity, on this machine. `show_result` takes the `ranking.json` it writes and shows a table with the queue beside the estimate, as a card in DeepSeek Harness and as a preview page in Codex and Claude Code.

## 0.1.15 (2026-12-21)

### Added

- A `show_result` tool shows a run made on this machine as the same circuit and measurement cards in DeepSeek Harness, and the same preview pages in Codex and Claude Code, as a hosted run. The script saves its diagram as SVG and its counts as JSON, and the tool reads those files. It works signed out and makes no request to QuPai. The card says **Local run** with the version of QuSpect. A file that names a chip or a device is refused: the card is for simulations on this machine.
- The `sandbox-sdk` skill has the local form of every hosted tool in one table, with functions for VQE, QUBO, Ising and the total variation distance.

### Changed

- QuPilot runs on this machine first, signed in or not. Before, a sign-in moved every drawing, simulation and optimization to QuPai's tools. The model now turns to them to emulate a real chip, to prepare a run on a real processor, when this machine cannot do the calculation, or when the user asks for QuPai.
- The other skills begin the same way. Four of them told the model to ask for a sign-in first, which contradicted `quspect-api`.
- A Max-Cut problem of more than 64 vertices runs on this machine instead of being refused.

### Fixed

- The simulation notes said that the SDK has no `rzz`, `rxx` and `ryy` gates. QuSpect 0.6.4 has them.

## 0.1.14 (2026-12-21)

### Added

- A chip's emulated noise can be changed. With QuPai's QuSpect tools at 0.15.0, `emulate_on_device` takes `noise_scale`, which multiplies every error of the chip (0 is no noise, 1 the chip as calibrated), and `calibration_overrides`, a what-if value for every qubit or coupler: T1, T2, the single-qubit, CZ and readout fidelities. The model keeps the circuit as it is and changes only the noise.
- A noise study the model can follow, in the `quspect-api` skill: the ideal result, the chip as calibrated, one what-if for each kind of error to find the one that costs the most, a noise series extrapolated to zero noise, and an optional run on the real chip beside the emulation. Both guides have a request that starts it.
- DeepSeek Harness shows a measurement card for an emulated run. It names the chip, the day of its calibration and the estimated fidelity. A run whose noise was scaled or overridden says **Not as calibrated** and what was changed, in DeepSeek Harness and on the preview pages of Codex and Claude Code.

### Fixed

- An emulated run had no measurement card in DeepSeek Harness; only Codex and Claude Code got its chart. The notes of 0.1.12 said every client did.

### Requires

- qupai-mcp-quspect 0.15.0 on the QuPai side for the two noise arguments. On an earlier QuPai the emulator runs the chip as calibrated, the arguments are not offered, and the model is told to say so.

## 0.1.13 (2026-12-21)

### Added

- **Run on hardware** in DeepSeek Harness. Under the answer of a finished turn, an ideal sampling of QuSpect code (up to six qubits) has a button that runs the same circuit on a real quantum processor: choose a vendor, enter your own API key for it (the card links to where the vendor issues one), choose a device and shots, look at the compiled run and confirm. QuPai compiles, sends and follows the task on your own account with the vendor, and the hardware counts are shown under the answer beside the simulation with the total variation distance and the classical fidelity. Circuits of up to six qubits.
- The key is encrypted in the browser for QuPai before it is sent, and the DeepSeek Harness host only carries it. QuPilot provides no vendor key.
- QuPai keeps each run in the user's account, in a conversation its lists of conversations leave out.
- The run is started by the user alone. No tool offers it to the model. When the run ends, the conversation is woken as QuPai's is: a background job of the session finishes with the counts and the comparison, and the model reads them against the simulation, with no message of the user's in between. A run that ended while DeepSeek Harness was not running is read when its conversation is next opened.

### Requires

- A QuPai that takes a result action's source from a plugin (`POST /v1/threads/{thread_id}/tool-actions/source`). On an earlier QuPai the button says that hardware runs are not open yet.

## 0.1.12 (2026-12-21)

### Added

- A `real-chips` skill runs a circuit on LogicQubit's real chips: the user opens a chip session for one of their keys in QuPai, and a QuSpect script on this machine sends the job there through QuPai, on the session's chip and qubits. The model compares the result with the ideal and the emulated counts. QuPilot's own tools still start no hardware job.
- Two hosted tools emulate a real quantum chip from the calibration its cloud published: `list_device_emulators` names the chips, with when each was calibrated, and `emulate_on_device` compiles a circuit for one as a real submission would be placed, then simulates it with that chip's gate and CZ fidelities, T1/T2 decay and readout errors. An emulated run gets the same measurement chart as a sampling run. It is still a simulation.

### Changed

- Hosted simulation is no longer held to six qubits: sampling takes up to 20 qubits (11 for exact density-matrix noise) and the variational tools 23, each call within 35 seconds. The six-qubit limit was meant for QuPai's own agents, which have a sandbox for wider work; a client outside QuPai has none. Needs QuPai with qupai-gateway 9c9bfa4 and qupai-mcp-quspect 0.14.0.

## 0.1.11 (2026-12-16)

### Changed

- Signing in needs no typed code. In DeepSeek Harness, Codex and Claude Code the QuPai page opens in your browser; press **Authorize** there and QuPilot is connected. The page sends the browser back to this computer, so a link someone else sends signs nobody in.
- The code stays for a client that runs on another computer: over SSH, in a container, or where DeepSeek Harness is opened at another machine's address. **Use a code instead** in the DeepSeek Harness panel shows it.

## 0.1.10 (2026-12-16)

### Added

- A platform that runs DeepSeek Harness for its users, one instance for each, can sign them in to QuPai itself. With `QUPILOT_SSO_URL` and `QUPILOT_SSO_TOKEN` set, the account panel offers **Sign in with** the platform's name; the user presses **Allow** on one QuPai page and types no code. Closing that page brings the sign-in options back. The guide says what the platform provides.

## 0.1.9 (2026-12-15)

### Changed

- The picture on the detail page in DeepSeek Harness, and at the top of both guides, shows four results from seeded runs of the QuSpect SDK: a Grover search circuit, a GHZ state with and without noise, the H₂ energy curve by VQE, and a Max-Cut solution. It replaces the Bell circuit. `scripts/preview` holds the scripts that produce it.
- The list of what the plugin can do names compilation to a device, noise models, chemistry and Hamiltonian evolution, and simulated annealing.

## 0.1.8 (2026-12-15)

### Changed

- The detail page in DeepSeek Harness lists what the plugin can do, two requests to try, what differs between signed out and signed in, and how to sign in. Version 0.1.7 showed only the picture.
- The picture has no background of its own, so it fits light and dark themes.
- The description shown in DeepSeek Harness is shorter; the details moved to the page below it.

## 0.1.7 (2026-12-15)

### Added

- A detail page for DeepSeek Harness: the plugin's page in **Plugins** shows a clearer description and one picture of a Bell circuit with its measurement result, in English and Chinese, in place of the full guide.

### Changed

- Both guides open with screenshots of the result pages, and the contents list is gone.

## 0.1.6 (2026-12-15)

### Changed

- Releases are published from GitHub when a release tag is pushed, with npm trusted publishing. The plugin itself is unchanged.

## 0.1.5 (2026-12-15)

### Security

- The MCP client and server libraries move from 2.2.0 to 2.5.0. This resolves GHSA-6prh-2h8m-c8cw in the client and GHSA-jm63-cq47-j5jp, GHSA-46jr-4wx8-v453 and GHSA-rvq5-wwqv-78pq in the server.

### Changed

- The bundled third-party notices include `@opentelemetry/api`, which the libraries now depend on.

## 0.1.4 (not published to npm)

### Changed

- The source moved to `plugins/qupilot` in [QuSpect/qupai-plugins](https://github.com/QuSpect/qupai-plugins). Links in the package and the guides name the new place.
- Installing in DeepSeek Harness from GitHub uses the address `github:QuSpect/qupai-plugins#path:/plugins/qupilot`.
- Release tags are named `qupilot-v<version>`.

## 0.1.3 (2026-12-14)

### Fixed

- The npm package page shows the English guide. The Chinese guide moved to `docs/README.zh-CN.md`.

## 0.1.2 (2026-12-14)

### Changed

- QuPilot is licensed under the Apache License 2.0, with a `NOTICE` file. Version 0.1.1 was published with all rights reserved.
- Both guides were rewritten.

## 0.1.1 (2026-12-14)

First release on npm.

### Added

- One package for DeepSeek Harness Web, Codex and Claude Code.
- Seven skills and 22 reviewed QuSpect tools.
- Signed out, the model runs the open-source QuSpect SDK on the user's machine.
- `QUPAI_API_KEY` connects the plugin where nobody can approve a sign-in in a browser.
