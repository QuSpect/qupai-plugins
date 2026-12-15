# QuPai plugins

[![check](https://github.com/QuSpect/qupai-plugins/actions/workflows/check.yml/badge.svg)](https://github.com/QuSpect/qupai-plugins/actions/workflows/check.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-green)](LICENSE)

Plugins and skills that bring [QuPai](https://qupai.quspect.com)'s scientific tools to the AI app you already use: DeepSeek Harness (DSH) Web, Codex and Claude Code. You keep your own model and your own conversation. A plugin adds what the model is missing for one field: skills that tell it how to do the work, and tools that do it.

This repository is the home of every QuPai plugin. Each plugin is a separate package with its own version, so you install only what you need.

## Contents

- [Plugins](#plugins)
- [Quick start](#quick-start)
- [Skills](#skills)
- [Accounts](#accounts)
- [Repository layout](#repository-layout)
- [Adding a plugin or a skill](#adding-a-plugin-or-a-skill)
- [Releases](#releases)
- [Help](#help)
- [License](#license)

## Plugins

| Plugin | What it does | Works in | Version | Guide |
| --- | --- | --- | --- | --- |
| [QuPilot](plugins/qupilot) | Quantum circuit design, simulation and optimization with [QuSpect](https://pypi.org/project/quspect/). Simulates on your own machine without an account | DSH Web, Codex, Claude Code | [![npm](https://img.shields.io/npm/v/%40quspect%2Fqupilot)](https://www.npmjs.com/package/@quspect/qupilot) | [English](plugins/qupilot#readme) · [简体中文](plugins/qupilot/docs/README.zh-CN.md) |

More plugins will be added here, one folder each. This table lists what is released.

## Quick start

You need Node.js 22.18 or later. Run the command for your app, and run it again to update.

```sh
npx @quspect/qupilot@latest install dsh      # DeepSeek Harness Web
npx @quspect/qupilot@latest install codex    # Codex
npx @quspect/qupilot@latest install claude   # Claude Code
```

Start a new session and try:

> Draw a Bell circuit and simulate 1,024 measurements with seed 7. Show the diagram and the distribution.

No account is needed for this: the model writes QuSpect code and runs the open-source SDK on your machine, which needs Python 3.10 or later. The [QuPilot guide](plugins/qupilot#readme) covers requirements for each app, signing in, limits, privacy and uninstalling.

## Skills

A skill is a folder with a `SKILL.md` file that tells the model how to do one kind of task. The model sees each skill's one-line description and reads the rest only when a task calls for it. Skills ship inside a plugin and are installed with it.

| Skill | Plugin | Use it for |
| --- | --- | --- |
| [`quspect-api`](plugins/qupilot/skills/quspect-api) | QuPilot | Writing or checking QuSpect circuits, gates, measurements and simulator code |
| [`circuit-recipes`](plugins/qupilot/skills/circuit-recipes) | QuPilot | Bell and GHZ states, Grover search, Grover-Long and the quantum Fourier transform |
| [`variational`](plugins/qupilot/skills/variational) | QuPilot | VQE, QAOA, parameterized circuits, Pauli Hamiltonians, molecular energies and gradient checks |
| [`ising-optimization`](plugins/qupilot/skills/ising-optimization) | QuPilot | Building and verifying QUBO and Ising models, constraints, penalties and feasible solutions |
| [`max-cut`](plugins/qupilot/skills/max-cut) | QuPilot | Weighted graph bipartitions, including balanced cuts and ties |
| [`sandbox-sdk`](plugins/qupilot/skills/sandbox-sdk) | QuPilot | Running QuSpect on your own machine: install, simulate, draw, and larger or custom simulations |
| [`algorithm-index`](plugins/qupilot/skills/algorithm-index) | QuPilot | Finding a quantum algorithm among 74 entries, with its speedup, assumptions and sources |

Each skill's description is in English. The instructions inside QuPilot's skills are written in Chinese.

## Accounts

No plugin here needs an account to install. What works without one is stated in each plugin's guide; QuPilot simulates locally when signed out.

Signing in connects a plugin to QuPai's hosted services, with the same account you use in QuPai's apps. The sign-in is a personal key that you can revoke in QuPai under **Settings › API keys**. Sign in through the plugin or in your own terminal, and never paste a key or a sign-in code into a conversation.

## Repository layout

```text
plugins/
  qupilot/               one plugin: its package, tests, guide, release checklist and license
    adapters/            what differs between DSH Web, Codex and Claude Code
    shared/              what the three have in common: the sign-in and the reviewed tool list
    skills/<skill>/      one skill: SKILL.md and its reference files
    prompts/             the instructions that route a task to a skill
    test/
.github/workflows/
  check.yml              builds, tests and packs each plugin on every pull request
  npm.yml                publishes one plugin to npm from its tag, when a maintainer starts it
```

## Adding a plugin or a skill

**A plugin.** Create `plugins/<name>/` with a `package.json` whose `test` script runs its tests and whose `repository.directory` names the folder. Give it a `README.md`, a `LICENSE` and a release checklist of its own, then add `<name>` to the list in `check.yml` and a row to the [Plugins](#plugins) table. A plugin must build and test with no account, key or private repository.

**A skill.** Create `plugins/<name>/skills/<skill>/SKILL.md`. Its front matter has a `name`, equal to the folder name, and a one-line `description` in English that says when the model should read it. Keep long material in reference files beside it. Then add the skill to the plugin's routing prompt and tests, and a row to the [Skills](#skills) table.

Open a pull request for every change. `check.yml` must pass before it is merged.

## Releases

Each plugin is released on its own. A tag names the plugin and the version, such as `qupilot-v0.1.5`, and releasing one plugin does not release the others. `npm.yml` publishes a tagged plugin to npm only when a maintainer starts it, and runs as a dry run unless told otherwise. Each plugin's release checklist has the full steps: [QuPilot's](plugins/qupilot/RELEASING.md).

## Help

Report a problem or ask for a plugin in [Issues](https://github.com/QuSpect/qupai-plugins/issues). Say which plugin, its version, and the app and operating system you use. Leave out keys, sign-in codes and anything private from your conversations.

## License

Each plugin carries its own license. QuPilot and the files at the root of this repository are under the [Apache License 2.0](LICENSE). QuPilot, QuSpect, QuPai and the orbit mark are names and marks of Quspect, and the license does not grant the right to use them.
