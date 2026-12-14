# QuPilot for DeepSeek Harness

[English](README.md) · [源代码](https://github.com/QuSpect/qupilot-plugin) · [管理员发版流程](https://github.com/QuSpect/qupilot-plugin/blob/main/RELEASING.md)

QuPilot 让你在 dsh 的标准会话中设计量子线路，调用 QuSpect 做模拟和优化。插件沿用你当前配置的模型。结果按线路图、测量分布、文字解读的顺序展示。

## 安装与升级

已验证 macOS、DeepSeek Harness Web 0.3.0-rc.1、Node.js 24 和 pnpm 11。使用终端安装前，请关闭 dsh Web。

首个版本为 **0.1.0**。发布前请按[本地构建](#本地构建)步骤安装。管理员发布 npm 包后，运行以下命令。

```sh
npx @quspect/qupilot@latest install
dsh web
```

也可以在 dsh Web 中打开 **插件 → 添加插件**，输入 `@quspect/qupilot`，安装后点击 **立即启用**。后续在 **插件 → QuPilot** 中检查更新即可。

**从本地预览版迁移**时，请保留旧安装包及原路径。关闭 dsh Web，待正式包发布后执行 `npx @quspect/qupilot@latest migrate`。安装器会通过 dsh 替换旧插件，保留原有的 QuPai 登录和 QuSpect 工具标识。如果安装新包失败，它会尝试重新安装原包。

## 连接 QuPai

1. 打开标准会话，点击输入框旁的 **QuPilot**。
2. 选择 **登录 QuPai**，打开 [QuPai 授权页](https://qupai.quspect.com/device)，登录后输入弹窗中的短码。
3. 确认应用名称为 **QuPilot for DSH**，再同意授权。返回 dsh 查看账号和当前可用的工具数。

已通过 QuPai CLI 在浏览器登录的用户，可以选择 **复用 CLI 登录**。更换 CLI 账号后需要重新连接。请勿把密码、授权码或密钥发送到聊天窗口。

| 命令 | 功能 |
| --- | --- |
| `/qupilot login` | 发起浏览器授权 |
| `/qupilot login cli` | 复用现有 QuPai CLI 浏览器登录 |
| `/qupilot status` | 检查 QuPai 连接和可用工具数 |
| `/qupilot logout` | 断开 dsh 的本地连接，保留 CLI 登录 |

## 试一次 Bell 态实验

> 画出 Bell 态的量子线路，在计算基下用 QuSpect 模拟采样 1024 次，种子设为 7。用一句话解释结果。

在理想模拟中，只会得到 00 和 11。接着可以问下面的问题。

> 在测量前给 q0 加一个 X 门，保留其他设置。重新绘图和采样，解释与上一轮的差别。

此时两位应该每次都不同。仅凭一个测量基下的计数无法证明纠缠。

在图表上可放大线路，切换源码、QASM 和 QSAL，查看计数、概率、对数刻度与误差棒，下载图像或 CSV。重新打开保存了完整结果的会话可以直接查看图表。

## 功能和数据

- 插件提供量子计算提示词和 7 个技能，涵盖线路 API、常用线路、变分算法、算法索引、二值优化、最大割和本地 SDK 示例。算法索引包含 74 篇参考资料。
- 插件按需加载已适配的 22 个 QuSpect 工具，实际可用范围由 QuPai 服务和账号授权决定。在线采样和变分优化最多支持 6 个量子比特。运行本地 SDK 示例需要另行配置 Python 依赖。插件不提交真机任务。
- QuPai 负责账号授权，dsh 在本机保存获得的个人密钥。复用 CLI 登录只保存密钥指纹。账号窗口可以读取当前账号的显示名称。需要撤销已签发的密钥时，请前往 QuPai 账号设置。
- 工具参数发往 `https://qupai.quspect.com/mcp/quspect`，结果会进入 dsh 当前模型的上下文。模型和计算用量遵循相应账号规则。会话记录和工作区中可能包含线路源码、图表和采样数据。
- 卸载前如需断开账号，先执行 `/qupilot logout`，再运行 `dsh plugin --profile web remove @quspect/qupilot`。

## 本地构建

建议使用全新的 Web 配置测试。在仓库根目录运行以下命令。

```sh
npm ci --ignore-scripts
npm test
npm pack
dsh plugin --profile web add "$PWD/quspect-qupilot-0.1.0.tgz"
dsh web
```

请保留安装时使用的归档。通过本地文件安装的插件需手动更新。构建和单元测试无需访问任何私有仓库，也不需要登录 QuPai 或调用模型。

本仓库包含 dsh 插件、提示词、技能、算法参考、可视化和 QuPai 客户端。QuPai 账号服务、MCP 服务端和 QuSpect SDK 独立维护。

[使用条款](LICENSE) · [来源声明](NOTICE)
