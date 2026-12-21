---
name: real-chips
description: Run a circuit on LogicQubit's real superconducting chips through QuPai. The user opens a chip session in QuPai; a script on this machine sends the jobs.
---

# 在真机上运行（LogicQubit 超导芯片）

真机运行通过 QuPai 到 LogicQubit 的芯片：用户在 QuPai 里为一把自己的密钥开启**芯片会话**，本机脚本在这个会话的
芯片和量子比特上提交作业。QuPilot 的线上工具不提交真机作业；模型能发起的真机运行只走本技能的脚本。有的客户端在 6 个量子比特以内的
理想采样完成后，回答下方另有「真机执行」按钮，由用户自己点击，用自己的厂商密钥在逻辑比特、Quafu、本源或天衍的
芯片上运行；模型不能点它；任务结束后，结果会随一条后台任务通知交给模型分析。其他情况下，这几家的芯片在 QuPai 网页里的对话中使用。

## 先仿真，再上真机

1. 在本机用 QuSpect 得到理想 counts（`sandbox-sdk`）。用户要用「真机执行」按钮时改用 `run_sampling`，按钮只跟着它出现。
2. 芯片在 `list_device_emulators` 里时，用 `emulate_on_device` 在这台芯片的仿真上跑同一条线路，看
   `estimated_fidelity` 和噪声下的分布，告诉用户真机大概会得到什么。想知道损失主要来自哪种误差，或外推能挽回
   多少，按 quspect-api 的 `references/chip-noise-study.md` 做假设实验和噪声序列。
3. 用户确认后再提交真机：说清芯片、比特、shots 和线路数。每个作业都是真实硬件运行，会计费，不要循环重试。

## 用户在 QuPai 里要做的（只能由用户本人完成）

- 在 QuPai 保存自己的 LogicQubit（LQCloud）密钥：芯片会话用它付费。
- 设置 › API 密钥：新建一把密钥，开启 **QPU**，在这把密钥上**开启芯片会话**：选芯片、量子比特、作业预算、
  分钟数和付费方式。会话到时、作业用完或用户结束时关闭。
- 在工作目录的 `.env` 里写两行，由用户自己填写：

  ```sh
  LQCLOUD_URL=https://qupai.quspect.com/rest/lqcloud
  LQCLOUD_API_KEY=<这把密钥>
  ```

不要在对话中索取、读取或打印密钥，也不要打开 `.env` 查看内容；脚本只读取这两个变量。

## 脚本

需要 Python 3.11 或 3.12（lqcloud 0.6 只发布了这两个版本）：

```sh
uv run --python 3.12 --with "quspect[logicalqubit]==0.6.4" python chip_run.py
```

```python
"""在会话的芯片和量子比特上运行一条线路，打印 counts。"""
import json
import os
from pathlib import Path

for line in Path(".env").read_text().splitlines():  # 用户填写的两行；不打印
    name, sep, value = line.partition("=")
    if sep and name.strip() in ("LQCLOUD_URL", "LQCLOUD_API_KEY"):
        os.environ.setdefault(name.strip(), value.strip())

from quspect import QuantumCircuit
from quspect.backends.logicalqubit import LogicalQubitProvider

CHIP = "QZ01-repetition_code"  # 会话里的芯片
QUBITS = [11, 12]              # 会话里的量子比特（q11、q12），线路只布在这些比特上
SHOTS = 1000

qc = QuantumCircuit(name="bell").h(0).cx(0, 1).measure_all()
backend = LogicalQubitProvider(store=False).get_backend(CHIP)
result = backend.run(qc, shots=SHOTS, physical_qubits=QUBITS)
print(json.dumps({"chip": CHIP, "qubits": QUBITS, "shots": SHOTS, "counts": result.counts}))
```

`backend.run` 按芯片编译线路（与 `emulate_on_device` 同一个编译器），提交后等到结果。`physical_qubits`
必须是会话里的比特，否则作业被拒。芯片名、比特以用户开启的会话为准，不确定时请用户在 QuPai 里查看。

## 结果

- 报告芯片、比特、shots、作业结果，并标明是**真机结果**。
- 用 `compare_distributions` 把真机 counts 与理想 counts、仿真 counts 对比，说明差别来自噪声还是 shot 噪声。
- 被拒时 SDK 会抛出 QuPai 写明原因和办法的消息，照原文告诉用户，不要绕开：
  没有会话（请用户开启）、比特不在会话里、作业预算用完或会话到时、密钥未开启 QPU、组织未开通 LogicQubit。
