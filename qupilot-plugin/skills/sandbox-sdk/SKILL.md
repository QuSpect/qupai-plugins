---
name: sandbox-sdk
description: Local QuSpect Python examples for custom and larger simulations.
---

# 本地 QuSpect SDK

线上模拟和编译最多 6 个量子比特。更大的计算先确认本地 Python、内存和依赖。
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
