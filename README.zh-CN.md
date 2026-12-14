# QuPilot

[English](README.md) · [源代码](https://github.com/QuSpect/qupilot-plugin) · [管理员发版流程](https://github.com/QuSpect/qupilot-plugin/blob/main/RELEASING.md)

QuPilot 支持 **DeepSeek Harness Web、Codex 和 Claude Code**。你继续用各客户端自己的模型对话。不登录时，模型在你的电脑上运行开源的 QuSpect。登录 QuPai 后，插件通过 QuSpect MCP 绘制量子线路、模拟采样和求解优化问题。

安装需要 Node.js 22.18 或更高版本、npm，以及你要用的客户端命令行工具。DSH Web 还需要 pnpm。安装测试环境为 macOS、Node.js 24、DSH 0.3.0-rc.1、pnpm 11、Codex CLI 0.177.4 和 Claude Code 2.1.346。

## 用本地安装包试用

管理员发布首个 npm 版本 **0.1.0** 前，请在安装包所在目录打开终端，只执行你需要的那一组命令。建议用独立的测试配置。安装依赖需要访问 npm。

**DSH Web** 请先关闭 Web 服务，保留原来的安装包。用干净的 Web 配置执行下面的命令。

```sh
dsh plugin --profile web add "$PWD/quspect-qupilot-0.1.0.tgz"
dsh web
```

**Codex**

```sh
archive="$PWD/quspect-qupilot-0.1.0.tgz"
npx --yes --package="$archive" qupilot install codex
npx --yes --package="$archive" qupilot login codex
```

**Claude Code**

```sh
archive="$PWD/quspect-qupilot-0.1.0.tgz"
npx --yes --package="$archive" qupilot install claude
npx --yes --package="$archive" qupilot login claude
```

如需查看状态或退出，将 `login` 换成 `status` 或 `logout`。试用期间如果看到以 `npx @quspect/qupilot@…` 开头的提示，请继续使用上面的本地包命令。保留归档原路径，便于重装和更新。

## npm 发布后安装或更新

| 客户端 | 安装或更新 | 登录 |
| --- | --- | --- |
| DSH Web | `npx @quspect/qupilot@latest install dsh` | 启动 `dsh web`，点击输入框旁的 **QuPilot** |
| Codex | `npx @quspect/qupilot@latest install codex` | `npx @quspect/qupilot@latest login codex` |
| Claude Code | `npx @quspect/qupilot@latest install claude` | `npx @quspect/qupilot@latest login claude` |

每次只安装选定的客户端。再次执行相应的安装命令即可更新。

- **DSH Web** 仍支持不带客户端名的 `npx @quspect/qupilot@latest install`。也可以从 **插件 → 添加插件** 输入 `@quspect/qupilot`，安装后点击 **立即启用**。从终端操作前请关闭 Web 服务。若原先安装的是本地包 `@quspect/dsh-quspect` 或 `@qupai/dsh-qupilot`，保留旧包原路径，发布后运行一次 `npx @quspect/qupilot@latest migrate dsh`。迁移保留已有 DSH 授权，失败时安装器会尝试恢复原插件。
- **Codex 和 Claude Code** 使用各自的插件管理器注册本地市场，启用 `qupilot@quspect-local`。插件文件保存在 `~/.qupilot/marketplaces/<客户端>/`，无须保留 npx 缓存。客户端需能启动 `node`。在你信任的工作目录打开新会话，按客户端提示确认插件与 MCP 权限。

## 不登录直接使用

没有 QuPai 账号也能用。未登录时，模型按 `sandbox-sdk` 技能把线路写成 Python 脚本，在你的电脑上运行开源的 [`quspect`](https://pypi.org/project/quspect/)，并报告脚本的真实输出。这期间不会向 QuPai 发送任何内容。

- 需要 Python 3.10 或更高版本，并允许客户端在工作区运行代码。装有 `uv` 时不会改动当前环境，否则模型用 pip 安装 `quspect`。
- 本地运行把线路图和分布图存为工作区里的 SVG 文件。DSH 的卡片、Codex 和 Claude Code 的预览页只用于线上工具。
- 登录后多出 22 个线上工具。本机能算的计算不需要登录。

## 连接和断开 QuPai

在 DSH 的 QuPilot 窗口选择 **登录 QuPai**，或在自己的终端运行相应的登录命令。打开 [QuPai 授权页](https://qupai.quspect.com/device)，登录后输入窗口或终端中的短码。确认应用名为 **QuPilot for DSH**、**QuPilot for Codex** 或 **QuPilot for Claude Code** 再批准。请勿将密码、授权码或密钥发给模型。

| 操作 | DSH 会话 | Codex 终端 | Claude Code 终端 |
| --- | --- | --- | --- |
| 复用已有 QuPai CLI 浏览器登录 | `/qupilot login cli` | `npx @quspect/qupilot@latest login codex --cli` | `npx @quspect/qupilot@latest login claude --cli` |
| 检查连接和可用工具 | `/qupilot status` | `npx @quspect/qupilot@latest status codex` | `npx @quspect/qupilot@latest status claude` |
| 在本地断开当前客户端 | `/qupilot logout` | `npx @quspect/qupilot@latest logout codex` | `npx @quspect/qupilot@latest logout claude` |

DSH 也支持 `/qupilot login`。三端各自授权。复用 CLI 登录时只保存指纹，切换 CLI 账号后需重新连接。若 Codex 或 Claude Code 只看到 `qupilot_status`，说明没有连接 QuPai，本地运行不受影响。要用线上工具，请先在终端确认授权，再刷新插件或新开会话。

**服务器和共用主机用密钥。** 无法在浏览器里批准时，在启动客户端的环境里设置 `QUPAI_API_KEY`。密钥在 QuPai 网页的 **设置 › API 密钥** 创建，只显示一次。客户端里已有的登录优先。`QUPAI_SERVER` 指向其他 QuPai 平台时，该密钥不会被使用并会报错。`logout` 不会清除它：取消该变量并重启客户端。

## 试一次 Bell 态实验

> 画出 Bell 态的量子线路，在计算基下用 QuSpect 模拟采样 1024 次，种子设为 7。先显示线路图和测量分布，再用一句话解释结果。

> 在测量前给 q0 加一个 X 门，保留其他设置。重新绘图和采样，解释与上一轮的差别。

理想模拟中，第一次只会得到 00 和 11。加 X 门后两位每次都不同。单个测量基下的计数无法独立证明纠缠。

**DSH Web** 在文字解读上方直接显示线路图和采样卡片。重新打开保存了完整结果的会话时仍可查看图表。

**Codex 和 Claude Code** 生成本地 `preview.html`，提示模型先给预览链接再解释结果，实际排版取决于客户端和模型。用浏览器打开 `~/.qupilot/results/` 下的预览即可离线缩放线路、查看计数和频率、切换对数刻度和误差棒。SVG、源码、可用的 QASM 和 QSAL，以及采样 CSV 和 JSON 随各自的预览保存。请将导出文件留在同一目录。

## 功能与数据

- 共用 7 个技能，涵盖线路 API、常用线路、变分算法、算法索引、二值优化、最大割和本地 SDK 示例。算法索引包含 74 篇参考资料。插件适配 22 个 QuSpect 工具，可用范围由服务和授权决定。在线采样和变分优化最多支持 6 个量子比特。运行本地 SDK 示例需另装 Python 依赖。
- 本地运行只在你的电脑上进行：未登录时插件不向 QuPai 发送任何内容。
- 工具参数发往 `https://qupai.quspect.com/mcp/quspect`，结果会进入当前客户端的模型上下文。插件不会调用 QuPai 模型、启动 QuPai 沙箱或提交量子真机任务。模型使用和在线计算分别遵循对应账号的用量规则。
- 浏览器授权签发的是个人密钥，服务端授予的权限可能超出 QuSpect。DSH 使用自己的凭据存储，账号面板可读取显示名称。Codex 和 Claude Code 分别使用当前系统账号下的 `~/.qupilot/accounts/codex.json` 和 `claude.json`。在 POSIX 系统上文件权限为 0600、目录为 0700，请妥善保护。本地退出不影响其他客户端或 QuPai CLI。如需撤销已签发的密钥，请前往 QuPai 账号设置。
- 会话、工作区和结果目录中可能保存线路和采样数据。卸载插件会保留这些内容和本地授权。如需断开账号请先退出，再用客户端插件管理器卸载，或按客户端运行 `dsh plugin --profile web remove @quspect/qupilot`、`codex plugin remove qupilot@quspect-local` 或 `claude plugin uninstall qupilot@quspect-local --scope user`。

## 从源码构建

在仓库根目录运行以下命令，然后使用上面的本地安装步骤。

```sh
npm ci --ignore-scripts
npm test
npm pack
```

构建和单元测试无需登录或访问私有仓库。安装包包含插件、提示词、技能、算法参考、可视化和客户端代码。QuPai 账号服务、远程 MCP 服务端和 QuSpect SDK 实现均独立维护。

[使用条款](LICENSE) · [来源声明](NOTICE)
