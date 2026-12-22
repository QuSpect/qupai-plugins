---
name: sandbox-sdk
description: Run QuSpect on this machine, the default for every calculation. Install, simulate, draw and show results, with no QuPai sign-in.
---

# 本地 QuSpect SDK

QuSpect 是开源 SDK（PyPI 上的 `quspect`，Apache-2.0）。在本机运行不需要 QuPai 账号、登录或密钥。
**默认用本技能：无论是否登录 QuPai，本机能算的都在本机算。**

## 在本机运行

需要 Python 3.10 或更高版本。把线路写成一个脚本，在用户的工作目录里运行，报告脚本的真实输出。

安装并运行，二选一：

```sh
uv run --with quspect==0.6.4 python bell.py        # 有 uv 时：不改动当前环境
python3 -m pip install quspect==0.6.4 && python3 bell.py   # 没有 uv 时：建议先建虚拟环境
```

最小例子，一个脚本保存线路图和计数：

```python
import json
from importlib.metadata import version

from quspect import QuantumCircuit
from quspect.ir import QASM2ExportConfig, QASM2Exporter, QASM2ExportMode
from quspect.simulation import Simulator
from quspect.visualization import draw_svg_circuit

SHOTS, SEED = 1024, 7
qc = QuantumCircuit(name="bell").h(0).cx(0, 1).measure_all()
result = Simulator(seed=SEED).run(qc, shots=SHOTS)
print(result.counts, result.num_shots)  # {'00': 527, '11': 497} 1024

draw_svg_circuit(qc).to_file("bell.svg")
qasm = QASM2Exporter(QASM2ExportConfig(mode=QASM2ExportMode.DECOMPOSE)).export(qc)
with open("bell-counts.json", "w") as f:
    json.dump({"counts": result.counts, "shots": result.num_shots, "seed": SEED, "circuit": qc.name,
               "num_qubits": qc.num_qubits, "quspect": version("quspect"), "qasm": qasm}, f)
```

运行后调用一次 `show_result`，客户端会画出线路图和测量分布：

```
show_result(circuit="bell.svg", counts="bell-counts.json", source="bell.py")
```

- `show_result` 只读取这些文件，不需要登录，不向 QuPai 发送任何内容，也不做计算。线路图和计数可以只给一个。
- 计数文件可加 `label`（图的标题）、`parameters`（绑定的参数）、`noise`（噪声模型的简称，含噪模拟时必须写）。
- `qasm` 是跑出这份计数的同一条线路，用于「真机执行」。理想采样都存上（最多 64 个量子比特），并写 `seed`；参数化线路先
  `bind_parameters`，线路末尾用 `measure_all()`。含噪线路、中途测量不能上真机，不必存；导出报错时也略去它。
- 不同结果超过 4096 种时，只保存最高频的 4096 种，并加 `"truncated": true`；`shots` 仍写实际次数。
- 客户端没有 `show_result` 时，另存 `display_sampling(result).to_file("bell-counts.svg")`，给出文件路径。
- 不要用它展示真机结果；真机结果用文字报告。
- 本机写线路用完整 SDK，不受线上工具 `code` 的受限语法约束；差别见 `references/simulate.md`。
- 结果标注为本机运行，并给出 quspect 版本、shots 和随机种子。

线上工具在本机的写法（VQE、QUBO、QFT、导出等）见 `references/local-tools.md`。

## 什么时候用 QuPai

本机做不到的事才用 QuPai 的线上工具：

- **芯片仿真**：带芯片误差的模拟，目前是一块虚构的示例芯片，用 `list_device_emulators` 和 `emulate_on_device`，见 quspect-api 技能。
- **真机的实时状态**：哪台在线、排队多久、今天的校准，用 `live_chips` 和 `chip_calibration`；为线路选芯片见 real-chips 技能。
- **真机运行**：见 real-chips 技能。
- **本机不能算**：客户端不能运行代码、没有 Python、装不上 QuSpect，或内存不够。线上采样最多 20 个量子比特、变分工具
  23 个，每次调用 35 秒，所以更大的计算仍在本机做。
- 用户明确要求用 QuPai。

线上工具未连接时，说明登录后能多做什么，请用户在客户端指定的入口登录。安装失败时如实说明，不要编造结果。

## 更深入的本机计算

示例使用 `quspect==0.6.4`。大的计算先跑小例子，确认内存和耗时。

- 模拟、噪声、测量和比特序见 `references/simulate.md`。
- 编译和设备拓扑映射见 `references/compile.md`。
- 哈密顿量演化见 `references/hamsim.md`。
- 变分算法见 `references/variational.md`。
- 二值优化见 `references/optimization.md`。
- 离线脉冲包络见 `references/pulse.md`。

## SDK 约定(写错最常见的几处)

- `QuantumCircuit(name=...)` 不收比特数:宽度由用到的最大下标推断。门方法链式返回自身。
- `measure(qubits, clbits)` 两个参数都是序列;`compose(other, qubits)` 必须给 `qubits`(other 的比特
  依次映射到哪里)。
- 比特序:态矢量下标的第 q 位是 qubit q(q0 是最低位);counts 键从左数第 k 个字符是经典位 k
  (q0 在最左)。两者方向相反:X 作用在 q0 上,态矢量下标是 1,counts 键是 `"100"`(3 比特)。
- `Parameter("t")` 可组成仿射表达式 `2*t + 0.1`;普通模拟前用 `bind_parameters({t: 0.5})` 绑定全部
  参数。
- 编译后的线路在物理比特上:逻辑比特 q 开始在 `initial_layout[q]`,结束在 `final_layout[q]`。读结果、
  比态矢量都要按 `final_layout` 换回逻辑比特。
- QuSpect 0.6.3 起(0.6.2 的三个已知问题都修了,不用再绕):
  - 单比特门只有 `u3`、只有 `u2`、或 `{rx, ry}` 的门集都能编译(加纠缠门 cz 或 cx)。
  - `transpile()` 保留 barrier 和噪声信道,信道跟着它所在的线走到物理比特上;线路名不保留。
  - `QuantumCircuit` 自带 `rzz`、`rxx`、`ryy`;`QubitOperator` 之间可以用 `*` 相乘;
    `reverse_jordan_wigner` 可用;`Simulator().statevector()` 遇噪声信道报错而不是返回一条随机轨迹。
  - 3 级编译在路由后还会把 CNOT/相位区域按耦合图重新综合,原来要插 SWAP 的线路可能一个都不用。
