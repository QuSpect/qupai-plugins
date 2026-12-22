---
name: real-chips
description: See which real quantum chips are online, their queue and calibration, find the best chip for a circuit, and run it on LogicQubit's real superconducting chips through QuPai, in a chip session the user opens.
---

# 选真机，在真机上运行

选芯片对各家厂商都适用，见下一节。

真机运行通过 QuPai 到 LogicQubit 的超导芯片：用户在 QuPai 里为一把自己的密钥开启**芯片会话**，本机脚本在这个会话的
芯片和量子比特上提交作业。QuPilot 的线上工具不提交真机作业；模型能发起的真机运行只走本技能的脚本。有的客户端在
理想采样或 6 个量子比特以内的芯片仿真完成后，回答下方另有「真机执行」按钮，由用户自己点击，用自己的厂商密钥在逻辑比特、Quafu、本源或天衍的
芯片上运行；模型不能点它；任务结束后，结果会随一条后台任务通知交给模型分析。其他情况下，这几家的芯片在 QuPai 网页里的对话中使用。

## 先选芯片

用户问哪台芯片在线、要排多久、某条线路用哪台好时，按下面做。芯片的实时数据只有 QuPai 有，所以前两步用线上工具；
排序是计算，在本机做。整个过程只读，不提交作业，不计费。

1. `live_chips` 列出用户能用的真机：是否在线、量子比特数、排队任务数和厂商预计的等待时间。它用用户自己保存在
   QuPai 的厂商密钥读取；没有密钥的厂商会注明，请用户本人在 QuPai 里保存，不要在对话里索取。
2. 只问状态时到此为止。要为线路选芯片，就挑出在线、`largest_connected` 不小于线路比特数的芯片，用一次
   `chip_calibration` 把厂商最近公布的校准存成本机的 JSON 文件（最多 8 台），并注明校准距今多少天。同一个文件夹里还有排序脚本 `rank_chips.py`。
3. 在工作目录写一个脚本，构建线路并调用它。`rank_chips.py` 不用打开、复制或改写：

   ```python
   import sys
   from pathlib import Path

   from quspect import QuantumCircuit

   FOLDER = Path("<chip_calibration 给出的文件夹>")
   sys.path.insert(0, str(FOLDER))
   from rank_chips import rank_chips

   qc = QuantumCircuit(name="ghz3").h(0).cx(0, 1).cx(1, 2).measure_all()
   result = rank_chips(qc, sorted(FOLDER.glob("chip-*.json")))
   for row in result["ranking"]:
       print(row["chip"], row["estimated_fidelity"], row["two_qubit_gates"], row["physical_qubits"])
   print(result["unplaced"])
   ```

   它把线路编译到每台芯片校准最好的几块区域，按门保真度和读出保真度估计整条线路的保真度，写出 `ranking.json`。
4. `show_result(ranking="ranking.json")` 显示排序，再用一两句话给出建议。

给建议时：

- 估计值不含等待期间的退相干，深线路在真机上会更差。它用来比较芯片，不是对结果的承诺。
- 先看校准日期。`calibration_age_days` 超过 7 天的芯片排在后面：芯片会漂移，旧校准算出的估计说明不了今天的状态，
  即使数字更高也不要首选，并把这一点告诉用户。为空表示厂商没有给出日期，如实说明，不要当成当天校准。
- 相差一两个百分点不算差别，这时选校准新、排队短的。离线的芯片排在最后，只作参考。
- `assumed` 大于 0，说明厂商没有公布其中几项数据，用了该芯片的中位数。`unplaced` 是放不下这条线路的芯片和原因。
- 选中的芯片在 `list_device_emulators` 里时，可以接着做下一节的仿真。排序给出的 `physical_qubits` 就是开启芯片会话时
  建议选的比特。逻辑比特以外的芯片不能用本技能的脚本运行，只能由用户在「真机执行」按钮或 QuPai 网页里运行。

## 先仿真，再上真机

1. 在本机用 QuSpect 得到理想 counts（`sandbox-sdk`）；下一步能做仿真时，仿真结果里已有理想 counts，可以省去这一步。用户要用
   「真机执行」按钮时，在计数文件里存上 `qasm` 和 `seed`（见 `sandbox-sdk`），按钮就出现在这次本机运行的下方。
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

CHIP = "<芯片名>"               # 会话里的芯片，按 QuPai 显示的名字填写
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
