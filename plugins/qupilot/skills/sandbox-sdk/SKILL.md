---
name: sandbox-sdk
description: Run QuSpect on this machine with no QuPai sign-in. Install, simulate, draw, and custom or larger simulations.
---

# 本地 QuSpect SDK

QuSpect 是开源 SDK（PyPI 上的 `quspect`，Apache-2.0）。在本机运行不需要 QuPai 账号、登录或密钥。
以下两种情况用本技能：没有登录 QuPai，或计算超出线上工具的范围。

## 未登录或离线：在本机运行

需要 Python 3.10 或更高版本。把线路写成一个脚本，在用户的工作目录里运行，报告脚本的真实输出。
不要因为没有登录就停下来，也不要在本机能算的时候要求用户登录。

安装并运行，二选一：

```sh
uv run --with quspect==0.6.4 python bell.py        # 有 uv 时：不改动当前环境
python3 -m pip install quspect==0.6.4 && python3 bell.py   # 没有 uv 时：建议先建虚拟环境
```

最小例子，一个脚本同时给出计数、线路图和分布图：

```python
from quspect import QuantumCircuit
from quspect.simulation import Simulator
from quspect.visualization import display_sampling, draw_svg_circuit

qc = QuantumCircuit(name="bell").h(0).cx(0, 1).measure_all()
result = Simulator(seed=7).run(qc, shots=1024)
print(result.counts, result.num_shots)  # {'00': 527, '11': 497} 1024
draw_svg_circuit(qc).to_file("bell.svg")
display_sampling(result).to_file("bell-counts.svg")
```

- 安装失败或没有 Python 时，如实说明，不要编造结果。此时登录 QuPai 使用线上工具是另一条路。
- 本机写线路用完整 SDK，不受线上工具 `code` 的受限语法约束；差别见 `references/simulate.md`。
- 结果标注为本地运行，并给出 quspect 版本、shots 和随机种子。

## 超出线上范围的计算

线上采样最多 20 个量子比特、变分工具 23 个，每次调用 35 秒。更大或更久的计算先确认本地 Python、内存和依赖。
示例使用 `quspect==0.6.4`。对照当前环境检查版本和耗时，先跑小例子。
只运行本地计算，不连接硬件。报告环境、输入、参数、种子、结果和校验，并标注本地来源。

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
