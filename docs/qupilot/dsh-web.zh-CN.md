# 在 DSH Web 里使用 QuPilot · 图文指引

**GitHub 仓库**　<https://github.com/QuSpect/qupai-plugins>

先用 Bell 态实验学习画线路、采样和读图，再加一个 X 门，看看为什么两位读数会从“总是相同”变成“总是不同”。

## 1. 安装并启用插件

请先安装 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness/blob/master/README.zh.md)，准备 Node.js 22.18 或更高版本、npm 和 pnpm。**以下两种安装方式任选一种。**

### 方式一　用 npx 安装

先关闭 DSH Web 服务，再在系统终端逐行执行。第一行将 QuPilot 安装或更新到最新版，第二行启动 DSH Web。

```sh
npx @quspect/qupilot@latest install dsh
dsh web
```

启动后，直接[确认插件已启用](#verify)。

### 方式二　在 DSH Web 中安装

1. 在左侧点 **插件**，再点右上角 **添加插件**。
   ![插件入口在左侧，新插件从右上角添加](images/plugins.png)
2. 在包名框输入 `@quspect/qupilot`，核对拼写与来源，点 **安装**。如果镜像还没有同步到所需版本，展开 **安装源** 选择 **npm 官方源**。
   <p><img src="images/add.png" width="510" alt="在添加插件窗口输入 @quspect/qupilot 并选择 npm 官方源"></p>
3. 看到 **已安装** 后，点 **立即启用**。
   <p><img src="images/enable.png" width="510" alt="安装成功后，底部有立即启用按钮"></p>

本文截图来自 macOS 上的 DSH Web 0.3.0-rc.1。登录部分使用 QuPilot 0.1.11，其余使用 0.1.9。界面可能随版本变化。

<a id="verify"></a>

### 确认插件已启用

打开 **新会话**，选择 **标准模式**。输入框下方出现蓝色轨道图标和 **QuPilot** 按钮，就可以开始了。

![标准模式下，输入框左下方有 QuPilot 按钮，右侧可以选择模型](images/input.png)

**如果右侧仍显示“请选择模型”**，先在 DSH 登录 DeepSeek 或添加模型 API Key，并选择能用的模型。请在 DSH 登录或设置界面填写凭据，不要把密钥发进对话。这里不需要登录 QuPai。

<img src="images/model.png" width="380" alt="DSH 的开始使用窗口提供添加 API Key 和登录两个入口">

### 选择下一步

**不登录 QuPai 就能用插件自带的 8 个技能（Skills）。登录后，还能通过 MCP 调用 QuSpect 线上工具。** 两种方式都用你在 DSH 里选择的模型。

| 想做什么 | 需要准备什么 | 从哪里开始 |
| --- | --- | --- |
| 看懂线路、学习算法 | DSH 模型和插件自带的技能 | [用技能提问](#skills) |
| 在本机模拟，得到两张 SVG | 另需 Python 3.10 或更高版本、QuSpect SDK 和本地执行权限 | [本机实验](#local) |
| 在对话里操作图表，下载采样数据 | 连接 QuPai，使用线上 QuSpect MCP 工具，无需为这个例子安装本地 Python | [连接 QuPai](#connect) |

<a id="skills"></a>

## 2. 不登录，先让技能讲清楚线路

技能是给模型看的操作指南。模型会按需读取，你也可以点名其中一个。只问原理时不需要 Python。把下面这一段粘贴到 **DSH 对话框**。

> 请先读 QuPilot 的 circuit-recipes 技能，用三句话解释如何用 H 门和 CNOT 门制备 Bell 态，以及测量时会看到什么。只做解释，不运行代码。

![DSH 用三步解释 H 门、CNOT 门和测量结果](images/skills.png)

**怎么确认用了技能？** 展开这轮对话的 **已完成**，再展开 **已调用工具**。本次记录中能看到 **加载技能 · circuit-recipes**。这个例子只作解释，没有实际采样。

<p><img src="images/expand.png" width="230" alt="在本轮的已完成下展开已调用工具"> <img src="images/loaded.png" width="245" alt="记录显示加载技能 circuit-recipes"></p>

如果只想了解原理，到这里就可以了。想直接使用在线图表，可以跳到[第 4 步](#connect)。

<a id="local"></a>

## 3. 不登录，在本机做一次模拟

插件自带技能，计算由本机 Python 环境中的 QuSpect SDK 完成。选择一个可写的空工作区。首次获取 SDK 可能需要联网。DSH 如提示运行命令或写入文件，先核对脚本、安装的依赖和保存路径。

> 请按 QuPilot 的 sandbox-sdk 技能在本机用 QuSpect 模拟 Bell 态。采样 1024 次，随机种子设为 7。把线路图和分布图保存为 bell.svg 和 bell-counts.svg，报告实测计数。

![本机使用 QuSpect 0.6.4 运行的两比特 Bell 线路](images/local-circuit.png)

本次实测得到 `00` 共 527 次，`11` 共 497 次，两者相加为 1024。计数来自程序输出。不同版本或随机种子下，次数可能不同。

![本机采样表格和 SVG 链接](images/local-counts.png)

在回复中点文件链接，或到任务工作区打开 `bell.svg`（线路图）与 `bell-counts.svg`（分布图）。本机结果也可能直接预览在对话里。

![DSH 生成的两个 SVG 文件](images/local-files.png)

<details>
<summary>打开本次实测生成的两张 SVG</summary>

[线路图](examples/bell.svg)和[测量分布图](examples/bell-counts.svg)来自同一次本机模拟。QuSpect 0.6.4 默认导出的分布图可能会截断右侧数字。配套脚本给图表右侧留了空白，计数不变。

![本机输出的 Bell 态线路图](examples/bell.svg)

![本机得到的 00 与 11 两种测量结果](examples/bell-counts.svg)

</details>

<details>
<summary>本机没有安装 SDK，或想自己复核结果</summary>

将[示例脚本 bell.py](examples/bell.py) 保存到一个空目录。已安装 `uv` 的用户可以在这个目录的终端中运行以下命令。若目录里已有同名 SVG，请先另存。

```sh
uv run --python 3.11 --with quspect==0.6.4 python bell.py
```

没有本地运行权限时，可以只让模型解释或生成代码，也可以继续下一步使用线上工具。没有实际执行记录时，预测不能当作采样结果。

</details>

<a id="connect"></a>

## 4. 从 DSH 发起 QuPai 登录

以下步骤适用于 QuPilot 0.1.11 或更高版本，并且 DSH 和浏览器在同一台电脑上。DSH 在另一台电脑上时，请[改用短码](#code)。

1. 点输入框旁的 **QuPilot → 登录 QuPai**。也可以在 DSH 会话中单独发送 `/qupilot login`，再在面板里点 **打开授权页**。
   <p><img src="images/guest.png" width="390" alt="未登录时可选择登录 QuPai 或复用 CLI 登录"></p>
2. 浏览器会打开 QuPai 页面，DSH 面板显示 **正在等待浏览器授权**。页面没有弹出时，在面板里点 **打开授权页**。
   <p><img src="images/device.png" width="390" alt="QuPilot 等待浏览器授权，可以打开授权页、改用授权码或取消"></p>

若你之前已通过 QuPai CLI 完成浏览器登录，可在第一步选 **复用 CLI 登录**，再回到 DSH 检查状态。

## 5. 在浏览器授权，再回 DSH 验证

1. 检查浏览器地址以 `https://qupai.quspect.com/` 开头，再按你看到的页面操作。
   - **看到“欢迎登录”**：用自己的 QuPai 账号登录，点 **登录并授权**。登录后会直接连接，不用再确认一次。还没有账号时可点 **立即注册**。
     <p><img src="images/signin.png" width="330" alt="QuPai 登录页，按钮为登录并授权"></p>
   - **已经登录过 QuPai**：核对标题是 **QuPilot for DSH 请求以你的身份操作**，阅读密钥权限和有效期，确认是本人刚发起的操作，再点 **授权**。信息不符时点 **拒绝**。
     <p><img src="images/review.png" width="376" alt="授权页显示 QuPilot for DSH、密钥权限、授权和拒绝按钮"></p>
2. 页面显示 **QuPilot 已连接 QuPai** 后，可以关闭它。
3. 回到 DSH。连接成功后，面板显示绿色的 **已连接**。本次显示 **QuSpect MCP · 22 个可用工具**，数量以实际返回为准。之后可点 **刷新状态**，或在会话中单独发送 `/qupilot status`。
   <p><img src="images/connected.png" width="396" alt="成功连接后，账号面板显示绿色已连接和工具数量"></p>
   <p><img src="images/status.png" width="505" alt="DSH 的状态命令回执显示 QuSpect MCP 22 tools"></p>

<a id="code"></a>

### DSH 在另一台电脑上，改用短码

授权后，浏览器要回到 DSH 所在的电脑才能完成连接。如果 DSH 是通过 SSH 启动的、运行在容器中，或你用其他机器的地址打开它，请用短码登录。

1. 点 **登录 QuPai**。面板可能直接显示由 8 个字母组成的短码。没有显示时，点 **改用授权码**。下图中已遮住短码。
   <p><img src="images/code-panel.png" width="390" alt="QuPilot 面板显示短码和打开 QuPai 授权页按钮"></p>
2. 点 **打开 QuPai 授权页**，检查浏览器地址是 [qupai.quspect.com/device](https://qupai.quspect.com/device)。需要时先登录 QuPai。
3. 页面标题是 **登录 qupai 命令行工具**。这里的 **终端显示的代码** 就是 DSH 面板给你的短码。填入自己的短码，点 **继续**。无需另开终端运行 `qupai login`。
   <p><img src="images/code.png" width="376" alt="在终端显示的代码输入框填写 QuPilot 给出的短码，然后点继续"></p>
4. 核对 **应用** 一栏是 **QuPilot for DSH**，代码与面板上的一致，再点 **授权**。然后回到 DSH 检查是否已连接。

登录页和授权页的截图来自 QuPai 的测试环境。计算结果来自实测，短码和个人信息已遮挡。

**保护账号。** 授权后 DSH 在本机保存个人密钥。密钥的实际权限可能比 QuSpect 计算更广。不要在对话中发送短码、密码或密钥。

<a id="mcp"></a>

## 6. 用线上 MCP 画线路和采样

MCP 是 DSH 调用 QuSpect 线上工具的接口。保持原来的 DSH 模型，发一条明确要求使用线上工具的消息。

> 请用 QuSpect 线上工具画出 Bell 态线路，在计算基下采样 1024 次，随机种子为 7。先展示线路图和测量分布，再用一句话解释结果。

![实测的 DSH 会话中，线路图和测量分布在前，文字解读在后](images/mcp.png)

**如何知道这一次真的调用了 MCP？** 展开 **已完成 → 已调用工具**。本次绘图的工具名以 `render_circuit_svg` 结尾，采样的工具名以 `run_sampling` 结尾。看到连接成功只说明工具可用，还要检查本轮记录。

![QuSpect 线上绘图工具调用](images/draw.png)
![QuSpect 线上采样工具调用](images/run.png)

本次线上结果与本机相同。理想情况下 `00` 和 `11` 各有一半概率，实际次数会有波动。只在一个测量基下得到同值结果，不能单独证明纠缠。

## 7. 只改一个门，再测一次

在**同一会话**继续发送以下内容。

> 在测量前给 q0 加一个 X 门。保持其他设置不变，用同样的线上工具重新画图和采样，并比较两次结果。

![测量前 q0 多出一个 X 门，读数变为 10 与 01](images/x-gate.png)

| 线路 | 00 | 01 | 10 | 11 | 合计 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bell 态 | 527 | 0 | 0 | 497 | 1024 |
| 给 q0 加 X 门 | 0 | 497 | 527 | 0 | 1024 |

这条线路把 q0 测到经典位 0，显示在左侧。X 门翻转这一位，`00` 变成 `10`，`11` 变成 `01`。比较时看两位是否相同，无需追求与截图完全相同的次数。

## 8. 读图与导出

- **线路图**可以放大，也能切换到 **源码、QASM、QSAL**。点右上角下载图标，可以保存 SVG、PNG 或可用的代码文件。
  ![线路卡片的下载菜单列出 SVG、PNG、Python、QASM 与 QSAL](images/save-circuit.png)
- **测量分布**里可切换计数、概率、线性和对数刻度。勾选 **误差棒 ±1σ** 查看抽样波动的估计。这里的概率来自计数除以采样总数。
  ![测量分布切换到概率并显示误差棒](images/chart.png)
- **要保存分布图**，点测量分布卡片右上角的下载图标，选 **SVG** 或 **PNG**。要分析计数，选 **CSV**。导入表格软件时将 `state` 列设为文本，保留 `00`、`01` 的前导零。
  ![测量卡片提供 CSV、SVG 和 PNG 下载](images/save-sample.png)

**用实测数据练习。** 打开[原始 Bell 态 CSV](examples/bell.csv) 和[给 q0 加 X 门后的 CSV](examples/bell-x.csv)。`state` 是测量结果，`count` 是次数，`probability` 是这个结果所占的比例。两份文件里的 `count` 各自相加都应得到 1024。

<a id="trouble"></a>

## 9. 断开连接与常见问题

点 **QuPilot → 断开连接**，或单独发送 `/qupilot logout`。这会清除当前 DSH 的本地连接，保留本机技能和保存的会话。要撤销已签发的个人密钥，前往 QuPai 的 **设置 → API 密钥**。

<img src="images/logout.png" width="396" alt="断开后 QuPilot 返回登录界面，CLI 登录不受影响">

| 遇到的情况 | 先检查这里 |
| --- | --- |
| 找不到 QuPilot 按钮 | 在 **插件 → 已安装插件 → QuPilot** 中确认 **QuPilot** 和 **本地技能加载** 两项均在运行，再打开标准模式新会话。 |
| 能看到按钮，不能发送消息 | 确认 DSH 已选择可用的模型。连接 QuPai 不会替你配置模型。 |
| 本机提示缺少 `quspect` | 检查运行脚本的 Python 环境，参考[第 3 步](#local)，或连接线上工具。 |
| 授权窗口关掉了，或一直没有连接 | 在面板重新点 **登录 QuPai**，再点 **授权**。浏览器和 DSH 不在同一台电脑上时，[改用短码](#code)。 |
| 短码过期或无法授权 | 取消旧请求，在 DSH 重新发起一次。只使用新面板中的短码。 |
| 已登录，计算仍在本机运行 | 0.1.14 之后的版本这样设计：本机能算的留在本机。要用线上工具，请在消息中写明“用 QuPai”。没有反应时发送 `/qupilot status`，确认 MCP 可用。 |
| 退出后仍能看到图表 | 已保存的历史卡片可以回看。以状态命令为准。若另设了 `QUPAI_API_KEY`，需从启动环境取消该变量并重启 DSH。 |

![QuPilot 详情页显示两个组件均在运行](images/components.png)

**数据去了哪里？** 模型和会话由 DSH 管理。未连接时，本机模拟无需向 QuPai 提交线路，使用的模型仍可能联网。使用线上 MCP 时，工具参数发送到 `https://qupai.quspect.com/mcp/quspect`，结果会回到 DSH 和当前模型。这里的实验都是模拟，不会提交量子真机任务。

[QuPilot 中文说明](../../plugins/qupilot/docs/README.zh-CN.md) · [npm 包](https://www.npmjs.com/package/@quspect/qupilot) · [DSH 插件管理说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/ui-plugin-manager/README.zh.md)
