<p align="center">
  <img src="plugins/qupilot/icon.svg" width="72" height="72" alt="QuPai">
</p>

<h1 align="center">QuPai Plugins</h1>

<p align="center">
  Official QuPai plugins and skills for DeepSeek Harness, Codex and Claude Code.
</p>

<p align="center">
  <a href="https://github.com/QuSpect/qupai-plugins/actions/workflows/check.yml"><img src="https://github.com/QuSpect/qupai-plugins/actions/workflows/check.yml/badge.svg" alt="check"></a>
  <a href="https://www.npmjs.com/package/@quspect/qupilot"><img src="https://img.shields.io/npm/v/%40quspect%2Fqupilot?label=qupilot&color=blue" alt="npm version of QuPilot"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A5%2022.18-brightgreen" alt="Node.js 22.18 or later">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache-2.0"></a>
</p>

<p align="center">
  <a href="#plugins">Plugins</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#skills">Skills</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="plugins/qupilot/docs/README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/assets/qupilot-showcase.png" width="100%" alt="Four results from the QuSpect SDK that QuPilot drives: a Grover search circuit that finds the marked state in 93.2% of shots, a GHZ state with and without noise, the H2 energy curve by VQE, and a Max-Cut solution on 8 nodes">
</p>

<p align="center">
  <sub>Real results from the open-source QuSpect SDK that QuPilot drives. <a href="plugins/qupilot/scripts/preview">How the picture is made</a>.</sub>
</p>

---

## Overview

QuPai plugins extend an AI coding agent with domain skills and tools from [QuPai](https://qupai.quspect.com). The agent keeps its own model and conversation. Each plugin is an independent package with its own version, tests and release cycle.

<table>
  <tr>
    <td width="33%" valign="top"><b>Local first</b><br>A plugin works without an account. QuPilot calculates on the user's machine with the open-source QuSpect SDK, signed in or not.</td>
    <td width="33%" valign="top"><b>Hosted services for the rest</b><br>One QuPai sign-in adds what a laptop cannot do, such as showing which real chips are online and emulating a chip's errors. Each plugin calls a fixed, reviewed list of tools.</td>
    <td width="33%" valign="top"><b>Native to each host</b><br>A plugin installs through the host's own plugin manager and leaves the model and the conversation to the host.</td>
  </tr>
</table>

| Term | Meaning |
| --- | --- |
| **Plugin** | An installable package for one or more agent hosts. It bundles skills, tools and the QuPai sign-in. |
| **Skill** | A folder with a `SKILL.md` file. The agent sees its one-line description and loads the full instructions on demand. |
| **Tool** | An operation the agent can call, such as rendering a circuit or sampling it. |

## Plugins

| Plugin | Description | Package | Version | License |
| --- | --- | --- | --- | --- |
| [**QuPilot**](plugins/qupilot) | Quantum circuit design, simulation and optimization with [QuSpect](https://pypi.org/project/quspect/). Runs locally without an account. | [`@quspect/qupilot`](https://www.npmjs.com/package/@quspect/qupilot) | [![npm](https://img.shields.io/npm/v/%40quspect%2Fqupilot?label=&color=blue)](plugins/qupilot/CHANGELOG.md) | Apache-2.0 |

Plugins are in the 0.x series: interfaces can change between minor versions, and each change is recorded in the plugin's changelog.

### Compatibility

| Plugin | DeepSeek Harness Web | Codex | Claude Code |
| --- | :---: | :---: | :---: |
| QuPilot | ✓ | ✓ | ✓ |

QuPilot requires Node.js 22.18 or later and is tested on macOS with DSH 0.3.0-rc.1, Codex CLI 0.177.4 and Claude Code 2.1.346.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/qupilot-circuit-dark.png">
    <img src="docs/assets/qupilot-circuit.png" width="49%" alt="QuPilot's result page for a Bell circuit: the circuit diagram with zoom controls and exports">
  </picture>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/qupilot-distribution-dark.png">
    <img src="docs/assets/qupilot-distribution.png" width="49%" alt="QuPilot's result page for 1,024 measurements of the Bell circuit: counts and frequencies for the states 00 and 11">
  </picture>
</p>

<p align="center">
  <sub>QuPilot's result pages in Codex and Claude Code, for a Bell circuit and 1,024 measurements of it.</sub>
</p>

## Installation

Install a plugin with its own command. Running the command again updates it.

```sh
npx @quspect/qupilot@latest install dsh      # DeepSeek Harness Web
npx @quspect/qupilot@latest install codex    # Codex
npx @quspect/qupilot@latest install claude   # Claude Code
```

Start a new session after installing. To confirm the installation and see whether the plugin is signed in:

```sh
npx @quspect/qupilot@latest status codex     # or: status claude
```

In DeepSeek Harness, enter `/qupilot status` in a conversation.

## Skills

Skills are installed with the plugin that contains them.

| Skill | Plugin | Scope |
| --- | --- | --- |
| [`quspect-api`](plugins/qupilot/skills/quspect-api) | QuPilot | QuSpect circuits, gates, measurements and simulator code |
| [`circuit-recipes`](plugins/qupilot/skills/circuit-recipes) | QuPilot | Bell and GHZ states, Grover search, Grover-Long, quantum Fourier transform |
| [`variational`](plugins/qupilot/skills/variational) | QuPilot | VQE, QAOA, parameterized circuits, Pauli Hamiltonians, molecular energies, gradient checks |
| [`ising-optimization`](plugins/qupilot/skills/ising-optimization) | QuPilot | QUBO and Ising models, constraints, penalties, feasible solutions |
| [`max-cut`](plugins/qupilot/skills/max-cut) | QuPilot | Weighted graph bipartitions, balanced cuts, ties |
| [`sandbox-sdk`](plugins/qupilot/skills/sandbox-sdk) | QuPilot | The default: run QuSpect on this machine and show the result; installation, simulation, drawing, custom simulations |
| [`real-chips`](plugins/qupilot/skills/real-chips) | QuPilot | See which real chips are online, find the best one for a circuit, and run it on LogicQubit's chips from this machine, within a chip session opened in QuPai |
| [`algorithm-index`](plugins/qupilot/skills/algorithm-index) | QuPilot | Index of 74 quantum algorithms with speedups, assumptions and sources |

Skill descriptions are in English. The instructions in QuPilot's skills are in Chinese.

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-dark.svg">
    <img src="docs/assets/architecture-light.svg" width="760" alt="An agent host loads a QuPai plugin. The plugin runs the QuSpect SDK on the user's machine, and calls QuPai hosted services only when signed in.">
  </picture>
</p>

- **Local by default.** QuPilot calculates with the open-source QuSpect SDK on the user's machine, signed in or not. Without a sign-in, a plugin makes no request to QuPai.
- **Hosted services for the rest.** A QuPai sign-in adds hosted tools for what the machine cannot do: reading the real chips' state and calibration, emulating a chip's errors, preparing a run on a real processor, or calculating where no code can run. QuPilot sends tool inputs to QuPai only (`https://qupai.quspect.com`), and exposes a fixed, reviewed list of tools.
- **The host stays in control.** The host owns the model, the conversation and tool approval. QuPilot makes no model calls of its own.

## Security and privacy

- A sign-in is a personal QuPai key, stored on the user's machine and revocable in QuPai under **Settings › API keys**.
- Keys, passwords and sign-in codes are never requested in a conversation. Sign in through the plugin's panel or a terminal.
- Each plugin's guide states what is stored and what is sent: [QuPilot, Data and privacy](plugins/qupilot#data-and-privacy).

## Repository structure

```text
.
├── plugins/
│   └── qupilot/              QuPilot: package, tests, guide and release checklist
│       ├── adapters/         Host-specific code for DSH Web, Codex and Claude Code
│       ├── shared/           Sign-in and the reviewed tool list
│       ├── skills/           One folder per skill
│       ├── prompts/          Routing from a task to a skill
│       └── test/
├── .github/
│   ├── ISSUE_TEMPLATE/       Forms for bug reports and requests
│   ├── workflows/check.yml   Build, test and pack every plugin on each pull request
│   └── workflows/npm.yml     Publish one plugin to npm from its tag
├── docs/assets/              Images used in this file
├── CONTRIBUTING.md
└── LICENSE
```

## Documentation

| Document | Contents |
| --- | --- |
| [QuPilot guide](plugins/qupilot#readme) · [简体中文](plugins/qupilot/docs/README.zh-CN.md) | Requirements, installation, sign-in, results, limits, privacy, removal |
| [DSH Web 图文指引 · 简体中文](docs/qupilot/dsh-web.zh-CN.md) | Install QuPilot, try a skill, simulate a Bell circuit locally and use QuSpect MCP after signing in. |
| [QuPilot changelog](plugins/qupilot/CHANGELOG.md) | What changed in each version |
| [QuPilot release checklist](plugins/qupilot/RELEASING.md) | How a version is built, tested and published |
| [Contributing](CONTRIBUTING.md) | Development setup, adding a plugin or a skill, pull requests |

## Versioning and releases

Each plugin has its own [semantic version](https://semver.org) and is released independently. A release is a tag of the form `<plugin>-v<version>`, for example `qupilot-v0.1.5`, on a commit of `main`. `npm.yml` builds, tests and publishes the tagged plugin to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers), so the repository stores no npm token.

## Support

Use [GitHub Issues](https://github.com/QuSpect/qupai-plugins/issues/new/choose) for bug reports and requests; the forms ask for the plugin, its version, the host and the operating system. Do not include keys, sign-in codes or private conversation content.

## License

Each plugin carries its own license. QuPilot and the files at the root of this repository are licensed under the [Apache License 2.0](LICENSE). QuPilot, QuSpect, QuPai and the orbit mark are names and marks of Quspect; the license does not grant the right to use them.
