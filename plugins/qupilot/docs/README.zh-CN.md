# QuPilot

[![npm](https://img.shields.io/npm/v/%40quspect%2Fqupilot)](https://www.npmjs.com/package/@quspect/qupilot)
[![License](https://img.shields.io/badge/license-Apache--2.0-green)](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/LICENSE)

[English](https://github.com/QuSpect/qupai-plugins/tree/main/plugins/qupilot#readme) · [源代码](https://github.com/QuSpect/qupai-plugins/tree/main/plugins/qupilot) · [更新记录](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/CHANGELOG.md) · [发版流程](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/RELEASING.md)

QuPilot 把基于 [QuSpect](https://pypi.org/project/quspect/) 的量子线路设计、模拟和优化带到 **DeepSeek Harness (DSH) Web、Codex 和 Claude Code**。你继续使用各客户端自己的模型和对话。

- **先在你的电脑上运行。** 不论是否登录，模型都编写 QuSpect 代码，在你的电脑上运行开源 SDK。不需要账号。
- **电脑做不到的交给 QuPai。** 登录 QuPai 后可以看到真机的当前状态（是否在线、排队、校准），并增加 24 个经过审查的 QuSpect 工具：用误差取常见水平的示例芯片做仿真，准备真机任务，以及在无法运行 Python 的机器上绘图、采样、编译和优化。
- **给模型用的技能。** 8 个技能涵盖线路 API、常用线路、VQE 和 QAOA、QUBO 和 Ising 模型、最大割、本地 SDK 用法、真机的选择与使用，以及 74 个量子算法的索引。
- **看得懂的结果。** DSH 在对话中显示线路图和测量分布卡片。Codex 和 Claude Code 生成可离线查看的预览页。

<p align="center">
  <img src="https://raw.githubusercontent.com/QuSpect/qupai-plugins/main/docs/assets/qupilot-showcase.zh.png" width="100%" alt="QuSpect SDK 的四个运行结果：93.2% 的采样找到目标态的 Grover 搜索线路、理想与含噪声的 GHZ 态、用 VQE 得到的 H2 能量曲线、8 个节点的最大割解">
</p>

<p align="center"><sub>由开源 QuSpect SDK 实际运行得到。 <a href="https://github.com/QuSpect/qupai-plugins/tree/main/plugins/qupilot/scripts/preview">这张图是怎样生成的。</a></sub></p>

## 环境要求

- Node.js 22.18 或更高版本和 npm，以及所选客户端的命令行工具（需在 `PATH` 中）。DSH Web 还需要 pnpm。
- 本地运行需要 Python 3.10 或更高版本，并允许客户端在工作区运行代码。
- 测试环境为 macOS、Node.js 24、DSH 0.3.0-rc.1、pnpm 11、Codex CLI 0.177.4 和 Claude Code 2.1.346。

## 安装

运行所选客户端对应的命令。再次运行即可更新。

| 客户端 | 安装或更新 |
| --- | --- |
| DSH Web | `npx @quspect/qupilot@latest install dsh` |
| Codex | `npx @quspect/qupilot@latest install codex` |
| Claude Code | `npx @quspect/qupilot@latest install claude` |

**DSH Web。** 从终端修改配置前请先关闭 Web 服务。不带客户端名的 `install` 也表示 DSH。也可以在 **插件 → 添加插件** 输入 `@quspect/qupilot`，安装后点击 **立即启用**。然后启动 `dsh web`，点击输入框旁的 **QuPilot**。

**Codex 和 Claude Code。** 安装器通过客户端自己的插件管理器注册本地市场，并启用 `qupilot@quspect-local`。插件文件保存在 `~/.qupilot/marketplaces/<客户端>/`，与 npx 缓存无关，请保留该目录。客户端需能启动 `node`。安装后在你信任的工作目录打开新会话，按客户端提示确认插件与 MCP 权限。每个插件提供 8 个技能和一个名为 `quspect` 的 MCP 服务。

**迁移 DSH 预览版。** 若原先从本地安装包安装了 `@quspect/dsh-quspect` 或 `@qupai/dsh-qupilot`，请保留旧包原路径，运行一次 `npx @quspect/qupilot@latest migrate dsh`。迁移保留已有的 DSH 登录，失败时会尝试恢复原插件。

## 试一次

登录 QuPai 后，先问下面任意一个。不需要任何量子基础。在 DeepSeek Harness 里，它们也在 **QuPilot** 面板中：点一下就会填进输入框。

| 问题 | 只用你的电脑 | 用 QuPai |
| --- | --- | --- |
| 5 枚量子硬币连在一起，每次落地都应该同一面。今天的量子计算机会错多少次？ | 从不出错：它只能扮演一台完美的量子计算机 | 在示例芯片上大约每 10 次错 1 次，每个错误结果都会列出 |
| 藏一个密码 10110，让量子计算机一次就找出来。今天的芯片有多少次能找对？ | 每次都对 | 在示例芯片上 10 次里约对 9 次，取决于线路怎么搭 |
| 现在有哪些真实的量子计算机可以用？要排多久？ | 无从得知 | 列出现在在线的芯片和排队情况。需要先在 QuPai 保存你自己的芯片厂商密钥 |

前两个回答把完美计算机和芯片并排画出，各一百个点，出错的用红色标出。这块芯片是虚构的示例，16 个量子比特，误差取今天常见的水平。它不是真实设备，也没有使用或描述任何厂商的芯片。

想用自己的线路，在本机运行、不登录：

> 画出 Bell 态的量子线路，在计算基下用 QuSpect 模拟采样 1024 次，种子设为 7。先显示线路图和测量分布，再用一句话解释结果。

> 在测量前给 q0 加一个 X 门，保留其他设置。重新绘图和采样，解释与上一轮的差别。

理想模拟中，第一次只会得到 00 和 11。加 X 门后两位每次都不同。单个测量基下的计数无法独立证明纠缠。

登录后，可以在花真机作业之前，先看芯片的误差会把线路变成什么样：

> 在示例芯片的仿真上运行 5 比特 GHZ 线路，4000 次采样，种子 7，与理想结果并排显示。这块芯片的哪一种误差代价最大？再做一组噪声序列，外推到零噪声。

模型在示例芯片上做仿真，与理想结果并排显示，然后每次只改善一类误差（CZ、读出、相干时间）重跑，最后放大芯片噪声并外推回零。这些全部是仿真：卡片上写明是示例芯片，噪声被放大或改写过的运行会标出**噪声已改**和所改的内容。改变噪声需要 QuPai 的 QuSpect 工具为 0.15.0 或更高版本；更早的版本只能按芯片原样仿真。

登录并在 QuPai 保存了自己的厂商密钥后，可以为线路选芯片：

> 现在有哪些真机在线？5 比特 GHZ 线路用哪台最好？

模型通过 QuPai 读取芯片状态和候选芯片的校准，然后在你的电脑上把线路编译到每台芯片，按估计保真度排序，并列出排队情况。整个过程只读，不提交任务，不产生费用。见[选真机](#选真机)。

## 在你的电脑上运行

没有 QuPai 账号也能用。本机能算的计算都留在本机，是否登录都一样。模型按 `sandbox-sdk` 技能把线路写成 Python 脚本，在你的电脑上运行开源的 [`quspect`](https://pypi.org/project/quspect/)，并报告脚本的真实输出。这期间不会向 QuPai 发送任何内容。

- 装有 `uv` 时不会改动当前 Python 环境，否则模型用 pip 安装 `quspect`。
- 本地运行把线路图存为工作区里的 SVG 文件，把计数存为 JSON 文件。`show_result` 工具读取它们，显示与线上结果相同的卡片或页面，并标明 **本机运行**。这个工具在本机运行，不需要登录。
- 模型在四种情况下使用 QuPai 的工具：查看真机的当前状态、仿真一块真机、准备真机任务、本机无法完成计算。你也可以直接要求使用 QuPai。

## 连接 QuPai

登录后可使用线上工具，本机能算的仍在本机运行。连接方式有四种，各客户端分别连接。

### 通过浏览器登录

在客户端发起登录，浏览器会打开 QuPai 页面。确认应用名为 **QuPilot for DSH**、**QuPilot for Codex** 或 **QuPilot for Claude Code**，然后点 **授权**。不用输入代码，连接成功后页面会提示。

| 操作 | DSH 会话 | Codex 终端 | Claude Code 终端 |
| --- | --- | --- | --- |
| 登录 | `/qupilot login` | `npx @quspect/qupilot@latest login codex` | `npx @quspect/qupilot@latest login claude` |
| 检查连接 | `/qupilot status` | `npx @quspect/qupilot@latest status codex` | `npx @quspect/qupilot@latest status claude` |
| 在本地断开 | `/qupilot logout` | `npx @quspect/qupilot@latest logout codex` | `npx @quspect/qupilot@latest logout claude` |

授权后，浏览器会回到它所在的电脑。如果客户端运行在另一台电脑上（通过 SSH、在容器中，或用其他机器的地址打开 DSH），请改为在 [QuPai 授权页](https://qupai.quspect.com/device) 输入 DSH 面板或终端显示的短码。在 DSH 中点 **改用授权码** 即可切换。

请勿在对话中发送密码、密钥或授权码。

### 复用 QuPai CLI 的登录

如果本机的 `qupai` 命令已通过浏览器登录，可以在 DSH 面板选择 **复用 CLI 登录**，运行 `/qupilot login cli`，或在终端的 `login` 命令后加 `--cli`。QuPilot 只保存该登录的指纹。切换 CLI 账号后需重新连接。

### 在服务器或共用主机上使用 API 密钥

无法在浏览器里批准时，在启动客户端的环境里设置 `QUPAI_API_KEY`。密钥在 QuPai 网页的 **设置 › API 密钥** 创建，只显示一次。

- 客户端里已有的登录优先。
- `QUPAI_SERVER` 指向其他 QuPai 平台时，该密钥会被拒绝。
- `logout` 不会清除它。请取消该变量并重启客户端。

### 通过提供 DSH 的平台登录

如果平台内嵌了 DSH 和 QuPilot，并且是 QuPai 的登录合作方，账号面板会显示 **使用〈平台名〉账号登录**。点击后，在打开的 QuPai 页面点 **授权** 即可，不用输入授权码。关闭该页面或点 **取消**，QuPilot 保持未登录。

平台需要在每个用户的 DSH 实例里设置以下环境变量：

| 变量 | 值 |
| --- | --- |
| `QUPILOT_SSO_URL` | 平台的签票接口：`https` 地址，同一台机器上可用 `http` |
| `QUPILOT_SSO_TOKEN` | 密钥，接口凭它判断这个实例属于哪个用户 |
| `QUPILOT_SSO_NAME` | 按钮上显示的平台名，最多 40 个字符，可不设 |

- QuPilot 发送 `POST`，带 `Authorization: Bearer <QUPILOT_SSO_TOKEN>` 和 `{"code": "BCDF-GHJK"}`。接口返回 `{"ticket": "<JWT>"}`，即该用户的 QuPai 合作方票据，其中 `sign_in_code` 为这个授权码。
- **每个用户使用单独的 DSH 实例。** 一个实例只保存一个 QuPai 连接，多人共用实例就会共用同一个 QuPai 账号。
- 接口只凭该密钥识别用户，并且只为该用户自己的实例发来的授权码签票。谁持有授权码对应的请求，谁就会得到密钥。
- 平台需要先在 QuPai 登记为登录合作方，并提供用于验证票据的公钥。
- 仅 DSH 支持这种方式。Codex 和 Claude Code 请使用其他方式。

## 你会看到什么

| | 本地运行和线上工具的结果 |
| --- | --- |
| DSH Web | 最终回答上方显示线路图卡片和测量分布卡片，重新打开已保存的会话时仍可查看 |
| Codex 和 Claude Code | `~/.qupilot/results/` 下可离线查看的 `preview.html`，同目录保存 SVG、源码、工具返回的 QASM 和 QSAL，以及采样的 CSV 和 JSON |

线路有明确的正确结果时，芯片仿真会与完美计算机并排显示：每一百次运行里各对了多少次。“正确”指完美计算机也会给出的结果，或它最可能给出的那个答案。为此 QuPai 会再做一次无噪声采样，每条线路只做一次。结果分散在很多种可能上时，没有这项对比。

本地运行的结果标明 **本机运行** 和所用的 QuSpect 版本，原文件也留在工作区。

预览页支持缩放、计数、经验频率、对数刻度、误差棒和下载。请将导出文件与预览页放在同一目录。

如果 Codex 或 Claude Code 只列出 `qupilot_status` 和 `show_result`，说明没有连接 QuPai，本地运行不受影响。要用线上工具，请先在终端检查连接，再刷新插件或新开会话。

<p align="center">
  <img src="https://raw.githubusercontent.com/QuSpect/qupai-plugins/main/docs/assets/qupilot-circuit.png" width="49%" alt="QuPilot 的 Bell 线路结果页：线路图、缩放按钮和导出文件">
  <img src="https://raw.githubusercontent.com/QuSpect/qupai-plugins/main/docs/assets/qupilot-distribution.png" width="49%" alt="QuPilot 的测量结果页：Bell 线路 1024 次采样中 00 和 11 的计数与频率">
</p>

<p align="center"><sub>Bell 线路及其 1024 次测量的结果页。</sub></p>

## 选真机

有两个工具读取真机。`live_chips` 列出你能用的芯片：是否在线、量子比特数、排队任务数和厂商预计的等待时间。`chip_calibration` 把最多 8 台芯片的校准存成你电脑上的 JSON 文件。QuPai 用你保存在那里的密钥向厂商读取（逻辑比特、北京量子院夸父、本源量子、天衍），没有密钥的厂商会注明，不会读取。密钥请在 QuPai 或「真机执行」卡片里保存，不要写进对话。

排序是计算，所以在你的电脑上做。`chip_calibration` 会把 `real-chips` 技能的脚本 `rank_chips.py` 存在校准文件旁边：它把线路编译到每台芯片校准最好的几块区域，再把公布的门保真度和读出保真度相乘。`show_result` 在 DSH 中把排序画成卡片，在 Codex 和 Claude Code 中生成页面。DSH 也会把 `live_chips` 画成卡片。

厂商的校准可能是几个月前的。表格列出校准日期和距今天数，标出读取时已超过一周的校准，并把这样的芯片排在校准较新的在线芯片之后。厂商没有给出日期时也会注明。

估计值用来比较芯片。它不含量子比特等待期间的退相干，深线路在真机上会更差。

## 真机执行

在 DeepSeek Harness 中登录 QuPai 后，完成的理想采样，无论在本机还是在 QuPai 上完成，回答下方都有 **真机执行** 按钮，6 个量子比特以内的芯片仿真也有。本机运行的线路在你点按钮之前不会离开你的电脑；点了之后，6 个量子比特以内的线路，QuPai 先模拟一次，计数与卡片一致才会继续；更宽的线路不再模拟，QuPai 登记你的计数，并在沙箱中编译线路，可能需要一两分钟。模型不能点它，也没有任何工具可以提交真机任务。

1. **选择厂商。** 列出你所在的 QuPai 组织开通的厂商，以及各自是否已保存 Key。
2. **填写你自己的 API Key**，每家厂商只需填一次。QuPilot 不提供 Key，卡片上有厂商发放 Key 的页面链接。密钥在浏览器中加密后才发送，由 QuPai 加密存储，之后只显示末 4 位。
3. **选择设备和采样次数**，点 **预览编译**。QuPai 把线路编译到这台设备，并显示将使用的物理比特。此时还没有提交任何内容。
4. **确认。** QuPai 用你自己在该厂商的账号提交一次任务并持续跟踪，在回答下方把真机计数和模拟结果并排显示，给出总变差距离和经典分布保真度。**停止** 会请求厂商取消任务，前提是该厂商支持取消。
5. **模型分析结果。** DeepSeek Harness 运行期间，对话里有一个后台任务跟踪这次真机任务。任务结束时，对话中出现一行提示，模型随即对照模拟结果分析，不会以你的名义发送消息。如果任务是在 DeepSeek Harness 没有运行时结束的，下次打开这个对话时会同样处理。停止这个后台任务只是不再跟踪；要请厂商取消任务，用回答下方的 **停止**。

任务排队时可以离开页面：QuPai 会继续跟踪，回到同一个浏览器后结果会显示在回答下方。这次任务也会保存在你的 QuPai 账号里，但不出现在 QuPai 的对话列表中。厂商对任务的收费由你和厂商之间结算。线路最多 64 个量子比特，并受设备可用比特数限制，且每个量子比特都在末尾测量。

## 范围

- 线上工具都是模拟，芯片仿真也一样：它用的是虚构的示例芯片，误差取常见水平，结果不代表任何厂商的芯片。QuPilot 的工具不提交真机任务。真机任务由你自己发起：在 DeepSeek Harness 中用[真机执行](#真机执行)，或者在 LogicQubit 真机上由本机脚本在你于 QuPai 开启的芯片会话里提交（`real-chips` 技能）。
- 线上采样最多支持 20 个量子比特(精确密度矩阵噪声 11 个)，变分工具 23 个，每次调用 35 秒。本地运行只受你的电脑的内存和时间限制。
- QuPilot 适配 24 个经过审查的 QuSpect 工具，另有两个读取厂商芯片的工具，实际可用范围由服务和你的权限决定。

## 数据与隐私

- **客户端始终由你掌控。** 模型、工具和对话由所选客户端管理。QuPilot 不调用 QuPai 模型，也不启动 QuPai 沙箱。
- **本地运行不出本机。** 不论是否登录，都不向 QuPai 发送任何内容。`show_result` 只读取交给它的文件。
- **线上工具的参数只发往 QuPai。** QuPilot 把参数发往 `https://qupai.quspect.com/mcp/quspect`，并把结果返回给客户端。`live_chips` 和 `chip_calibration` 向同一主机查询厂商的芯片，请求中不含你的线路，厂商密钥始终留在 QuPai。模型用量和线上计算分别遵循各自账号的规则。
- **登录凭据是个人密钥。** 浏览器授权签发个人密钥，其服务端权限可能超出 QuSpect。DSH 把它保存在自己的凭据存储中，账号面板可读取你的显示名称。Codex 和 Claude Code 各自使用 `~/.qupilot/accounts/` 下的文件，在 POSIX 系统上仅当前用户可读（文件 0600、目录 0700）。请妥善保护该目录。
- **断开只影响本机当前客户端。** 其他客户端和 QuPai CLI 保持登录。如需撤销密钥，请前往 QuPai 的 设置 › API 密钥。
- **记录保留在磁盘上。** 会话、工作区和本地结果中可能包含线路源码和测量数据。

## 卸载

先断开连接以清除保存的登录，再用客户端的插件管理器卸载，或运行：

```sh
dsh plugin --profile web remove @quspect/qupilot
codex plugin remove qupilot@quspect-local
claude plugin uninstall qupilot@quspect-local --scope user
```

卸载不会删除会话、结果和其他客户端的登录。

## 开发

构建和测试不需要私有仓库、账号或模型。

```sh
npm ci --ignore-scripts
npm test
npm pack
```

`npm pack` 生成 DSH 用的 `client.js`、Codex 和 Claude Code 用的 `dist/`，并写出 `quspect-qupilot-0.1.19.tgz`。发版前可以这样试用该安装包：

```sh
archive="$PWD/quspect-qupilot-0.1.19.tgz"

# DSH Web，使用干净的配置
dsh plugin --profile web add "$archive"
dsh web

# Codex 或 Claude Code
npx --yes --package="$archive" qupilot install codex
npx --yes --package="$archive" qupilot login codex
```

查看状态或断开时，同样用 `npx --yes --package="$archive" qupilot` 代替 `npx @quspect/qupilot@latest`。DSH 也可以从 GitHub 安装：`dsh plugin --profile web add "github:QuSpect/qupai-plugins#path:/plugins/qupilot"`。本仓库包含多个插件，地址中必须写明文件夹。此时 DSH 会自行构建并请你允许构建脚本。

| 路径 | 内容 |
| --- | --- |
| `shared/` | QuPai 登录、经过审查的 QuSpect 工具清单、本地结果工具、结果校验和图表计算 |
| `prompts/`、`skills/` | 各客户端共用的指引和 8 个技能 |
| `adapters/dsh/` | DSH 插件：工具加载、对话卡片和账号面板 |
| `adapters/codex/`、`adapters/claude/` | 各客户端的清单和插件管理操作 |
| `adapters/native/` | Codex 和 Claude Code 共用的本地 MCP 进程和预览页 |
| `test/` | 单元测试，用 `npm test` 运行 |

安装包不包含 QuPai 账号服务、远端 MCP 实现和 QuSpect SDK 代码。发版按[发版流程](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/RELEASING.md)进行。

## 许可证

QuPilot 采用 [Apache License 2.0](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/LICENSE) 许可。署名信息见 [NOTICE](https://github.com/QuSpect/qupai-plugins/blob/main/plugins/qupilot/NOTICE)。随附的本地 MCP 进程包含第三方组件，其许可证在 `THIRD-PARTY-NOTICES.txt` 中一并分发。

QuPilot、QuSpect、QuPai 和轨道标志是 Quspect 的名称和标志，本许可证不授予使用它们的权利。
