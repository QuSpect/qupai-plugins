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
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="plugins/qupilot/docs/README.zh-CN.md">简体中文</a>
</p>

---

## Overview

QuPai plugins extend an AI coding agent with domain skills and tools from [QuPai](https://qupai.quspect.com). The agent keeps its own model and conversation. Each plugin is an independent package with its own version, tests and release cycle.

| Term | Meaning |
| --- | --- |
| **Plugin** | An installable package for one or more agent hosts. It bundles skills, tools and the QuPai sign-in. |
| **Skill** | A folder with a `SKILL.md` file. The agent sees its one-line description and loads the full instructions on demand. |
| **Tool** | An operation the agent can call, such as rendering a circuit or sampling it. |

## Plugins

| Plugin | Description | Package | Version | License |
| --- | --- | --- | --- | --- |
| [**QuPilot**](plugins/qupilot) | Quantum circuit design, simulation and optimization with [QuSpect](https://pypi.org/project/quspect/). Runs locally without an account. | [`@quspect/qupilot`](https://www.npmjs.com/package/@quspect/qupilot) | [![npm](https://img.shields.io/npm/v/%40quspect%2Fqupilot?label=&color=blue)](https://www.npmjs.com/package/@quspect/qupilot) | Apache-2.0 |

### Compatibility

| Plugin | DeepSeek Harness Web | Codex | Claude Code |
| --- | :---: | :---: | :---: |
| QuPilot | ✓ | ✓ | ✓ |

QuPilot requires Node.js 22.18 or later and is tested on macOS with DSH 0.3.0-rc.1, Codex CLI 0.177.4 and Claude Code 2.1.346.

## Installation

Install a plugin with its own command. The same command updates it.

| Host | Command |
| --- | --- |
| DeepSeek Harness Web | `npx @quspect/qupilot@latest install dsh` |
| Codex | `npx @quspect/qupilot@latest install codex` |
| Claude Code | `npx @quspect/qupilot@latest install claude` |

Start a new session after installing. Requirements for each host, sign-in, limits and removal are documented in the plugin's guide: [QuPilot](plugins/qupilot#readme) ([简体中文](plugins/qupilot/docs/README.zh-CN.md)).

## Skills

Skills are installed with the plugin that contains them.

| Skill | Plugin | Scope |
| --- | --- | --- |
| [`quspect-api`](plugins/qupilot/skills/quspect-api) | QuPilot | QuSpect circuits, gates, measurements and simulator code |
| [`circuit-recipes`](plugins/qupilot/skills/circuit-recipes) | QuPilot | Bell and GHZ states, Grover search, Grover-Long, quantum Fourier transform |
| [`variational`](plugins/qupilot/skills/variational) | QuPilot | VQE, QAOA, parameterized circuits, Pauli Hamiltonians, molecular energies, gradient checks |
| [`ising-optimization`](plugins/qupilot/skills/ising-optimization) | QuPilot | QUBO and Ising models, constraints, penalties, feasible solutions |
| [`max-cut`](plugins/qupilot/skills/max-cut) | QuPilot | Weighted graph bipartitions, balanced cuts, ties |
| [`sandbox-sdk`](plugins/qupilot/skills/sandbox-sdk) | QuPilot | Local QuSpect SDK: installation, simulation, drawing, larger and custom simulations |
| [`algorithm-index`](plugins/qupilot/skills/algorithm-index) | QuPilot | Index of 74 quantum algorithms with speedups, assumptions and sources |

Skill descriptions are in English. The instructions in QuPilot's skills are in Chinese.

## Architecture

```mermaid
flowchart TB
  subgraph local["User's machine"]
    host["Agent host<br/>DSH Web, Codex or Claude Code"]
    plugin["QuPai plugin<br/>skills and tools"]
    sdk["QuSpect SDK<br/>open source, local simulation"]
    host --> plugin
    plugin --> sdk
  end
  cloud["QuPai hosted services"]
  plugin -. "signed in only" .-> cloud
```

- **Local by default.** Without a sign-in, a plugin makes no request to QuPai. QuPilot simulates with the open-source QuSpect SDK on the user's machine.
- **Hosted services on sign-in.** A QuPai sign-in adds hosted tools. QuPilot sends tool inputs to a single address, `https://qupai.quspect.com/mcp/quspect`, and exposes a fixed, reviewed list of tools.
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
├── .github/workflows/
│   ├── check.yml             Build, test and pack every plugin on each pull request
│   └── npm.yml               Publish one plugin to npm from its tag
├── CONTRIBUTING.md
└── LICENSE
```

## Contributing

Changes go through pull requests and must pass `check.yml`. [CONTRIBUTING.md](CONTRIBUTING.md) describes how to add a plugin or a skill and how to run the tests.

## Versioning and releases

Each plugin has its own [semantic version](https://semver.org) and is released independently. A release is a tag of the form `<plugin>-v<version>`, for example `qupilot-v0.1.5`. `npm.yml` publishes the tagged plugin to npm when a maintainer starts it, and is a dry run by default. Release steps are in each plugin's checklist: [QuPilot](plugins/qupilot/RELEASING.md).

## Support

Use [GitHub Issues](https://github.com/QuSpect/qupai-plugins/issues) for bug reports and requests. Include the plugin, its version, the host and the operating system. Do not include keys, sign-in codes or private conversation content.

## License

Each plugin carries its own license. QuPilot and the files at the root of this repository are licensed under the [Apache License 2.0](LICENSE). QuPilot, QuSpect, QuPai and the orbit mark are names and marks of Quspect; the license does not grant the right to use them.
