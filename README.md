# QuPai plugins

[简体中文](README.zh-CN.md)

| Plugin | Host | Capabilities |
| --- | --- | --- |
| [QuPilot](qupilot-plugin/) | DeepSeek Harness Web | Design quantum circuits, visualize QuSpect simulations and solve binary optimization problems using your existing DSH model and QuPai account. |

## Getting started

See the [QuPilot installation guide](qupilot-plugin/README.md) for the registry command, a local build and account setup. To test from this repository before the first npm release, use the local build instructions.

Each plugin has its own package manifest, tests and release process. An administrator publishes QuPilot manually using the [release checklist](RELEASING.md).

## Usage and rights

The QuPilot package includes the DSH integration, prompt, skills, reference notes, account client and visualizations. QuPai identity, hosted MCP services and the QuSpect SDK are maintained separately. See the [license](qupilot-plugin/LICENSE) and [notices](qupilot-plugin/NOTICE).
