# 本地环境中的哈密顿量模拟(quspect.hamsim)

用 `quspect.hamsim.compile_evolution` 把 exp(−iHt) 编成目标拓扑与门集上的线路,做时间扫描、步数与误差
研究、和 qiskit 对比。单次、规模小的编译走 `compile_hamiltonian_evolution` 工具;本文只讲工具固定选项
做不到的部分。本地环境只做本地编译与模拟。

## 什么时候离开工具

`compile_hamiltonian_evolution` 的设置是固定的:`block_steps=1`(小公式,即这样编出来不超过 256 个两比特门、512 个旋转的,
另整体编一次取少的)、网络综合的搜索量比 SDK 默认小、ladder 的 transpile 级别至多 1、
`term_order_cost="estimate"`、`error_metric` 在 12 比特以内为 `"state"` 否则 `"bound"`,至多 200 步、
32 比特、512 项,QASM 只在 64 KiB 以内返回。单步的阶梯线路超过 40000 操作、或整条在设备上超过 640000 操作的
公式它在编译前拒绝;35 秒内网络综合没编完时返回阶梯线路(`compile_path` 写明)。下列情况改为本地计算:

- 要更少的双比特门:默认组合(`block_steps=None`、level 2、`term_order_cost="compile"`)更慢但更省,
  6 比特 TFIM 链、t=2、eps=1e-2 实测 order 2 为 221 对 268 个 CZ,order 1 为 1290 对 2520。
- 工具拒绝的大公式,或工具只返回了阶梯线路(`compile_path` 不是 `"default"`)而要更少的门:本地环境有时间做完整的综合。
- 时间扫描、步数对误差、order 或项序的比较、与 qiskit 的对照;要从编译结果算观测量或画图。
- 13–16 比特仍用模拟误差 `"state"`:对易子上界 `"bound"` 很保守,16 比特 Heisenberg 链 order 2、
  eps=1e-2(工具设置)给 117 步、9831 个 CZ,`"state"` 只要 23 步、1935 个。`"bound"` 不支持 order 4。

## 哈密顿量的写法

`pauli_terms(h)` 规范化成 `(num_qubits, [(letters, qubits, coeff), ...])`,`compile_evolution` 和下面的
函数都先走它。接受:`(letters, qubits, coeff)` 三元组(`letters[i]` 作用在 `qubits[i]`,与
`SparsePauliOp.from_sparse_list` 同约定)、qiskit `SparsePauliOp`、`quspect.QubitOperator`。
恒等项(只贡献全局相位)和零系数被丢掉;复系数报错(H 必须厄米)。**项的顺序就是乘积公式的顺序**,
会影响 Trotter 误差和门数(见下文的项序一段)。工具格式 `[{"pauli", "qubits", "coeff"}]`(`fermion_to_qubit`
返回的 `["paulis"]`)一行转换;带 `coeff_imag` 的项说明算符不厄米,先补共轭项。

```python
from qiskit.quantum_info import SparsePauliOp
from quspect import QubitOperator
from quspect.hamsim import pauli_terms

triples = [("ZZ", (0, 1), -1.0), ("ZZ", (1, 2), -1.0), ("X", (0,), -0.5), ("X", (1,), -0.5), ("X", (2,), -0.5)]
spo = SparsePauliOp.from_sparse_list(triples, num_qubits=3)
qop = QubitOperator({tuple((q, p) for p, q in zip(l, qs)): c for l, qs, c in triples})
paulis = [{"pauli": "", "qubits": [], "coeff": 0.7}] + [  # fermion_to_qubit(...)["paulis"] 的形状
    {"pauli": l, "qubits": list(qs), "coeff": c} for l, qs, c in triples]
assert not any("coeff_imag" in t for t in paulis)
from_tool = [(t["pauli"], tuple(t["qubits"]), t["coeff"]) for t in paulis]  # 一行转换

for name, h in [("triples", triples), ("SparsePauliOp", spo), ("QubitOperator", qop), ("tool", from_tool)]:
    n, terms = pauli_terms(h)
    print(f"{name:14s} n={n} terms={len(terms)} same={sorted(terms) == sorted(triples)}")
```

## compile_evolution

```text
compile_evolution(hamiltonian, time, target=None, *, steps=None, order=2, eps=None,
    term_order="input", error_metric="auto", methods=("network", "ladder"), optimization_level=2,
    ladder_level=None, seed=0, num_qubits=None, layout_trials=2, network_configs=None, layouts=None,
    finalize_permutation=True, max_steps=4096, network_graphs=("device", "path", "cycle"),
    term_order_cost="compile", block_steps=None) -> EvolutionResult
```

- 给 `steps`,或给 `eps` 找满足误差的最少步数。`order` 1(Lie–Trotter)、2(Strang)、4(Suzuki)。
- `error_metric`:`"state"` 是随机态与 |0101…⟩ 上模拟的最坏态误差(≤16 比特),`"bound"` 是对易子
  上界(order 1、2),`"auto"` 能用 `"state"` 就用。
- `term_order`:`"input"`、`"support"`(同组比特上的项相邻,按重叠图着色分层)或 `"auto"`(要 `eps`;
  `term_order_cost="compile"` 逐个编译比较,`"estimate"` 只估算)。
- 两个候选实现同一个酉,双比特门少者胜:`"network"` 在耦合图上做 Pauli 网络综合;`"ladder"` 是教科书
  线路经 `transpile`(级别 `ladder_level`,缺省同 `optimization_level`)。
- `block_steps`:`None` 自动(整式太大时编成一步块重复)、`0` 从不、k 按 k 步一块;
  `finalize_permutation=True` 时网络末尾只综合到比特置换,置换记进 `final_layout`。
- `target` 缺省是全连接 + `{cz, h, rz, s, sdg, t, tdg, x, y, z}`。门集要有通用单比特集:
  `{rz, sx}`、`{rz, h}`、`{rz, rx}`、`{rz, ry}`,0.6.3 起还有 `{rx, ry}`、只有 `u2`、只有 `u3`;
  不通用的(如只有 `rz`)报 `cannot express arbitrary single-qubit gates`。

`EvolutionResult` 的字段:`circuit`(物理比特上的线路)、`initial_layout` / `final_layout`
(`layout[逻辑] = 物理`)、`order`、`steps`、`term_order`、`rotations`(乘积公式,`(letters, qubits, θ)`
表示 exp(−iθP))、`method`、`two_qubit_gates`、`two_qubit_depth`、`error_estimate` 与 `error_metric`
(只给 `steps` 时为 None)、`candidates`(各候选的双比特门数)、`transpile_result`,另有
`network_layout`、`network_config`、`network_graph`、`term_order_table`、`block_steps`。

```python
from quspect.hamsim import compile_evolution
from quspect.ir import QASM2Exporter
from quspect.transpiler import CompilationTarget

n = 6
H = [("ZZ", (i, i + 1), -1.0) for i in range(n - 1)] + [("X", (i,), -1.0) for i in range(n)]
line = CompilationTarget.from_coupling_map(n, [(i, i + 1) for i in range(n - 1)], native_gates={"cz", "rz", "sx", "x"})
res = compile_evolution(H, 2.0, line, eps=1e-2, order=2, seed=7)
print(res.steps, res.method, res.candidates, res.two_qubit_depth, f"{res.error_estimate:.1e}", res.error_metric)
print("layout", res.initial_layout, "->", res.final_layout, "width", res.circuit.num_qubits)

qc = res.circuit.copy()  # 采样用:逻辑比特 q 在物理比特 final_layout[q],量到经典位 q
qc.measure([res.final_layout[q] for q in range(n)], list(range(n)))
qasm = QASM2Exporter().export(qc)
print(len(qasm.encode()), "bytes; fits the qasm argument:", len(qasm.encode()) <= 64 * 1024)
```

## 编译后怎么读逻辑比特

- 逻辑比特 q 从物理比特 `initial_layout[q]` 开始、在 `final_layout[q]` 结束,其余物理比特从 |0⟩ 回到 |0⟩;
  两者常常不同(网络把末尾置换吸收进布局)。初态门加在 `initial_layout[q]` 上。
- `circuit.num_qubits` 按用到的最高下标推断,可能小于设备比特数:先对每个物理比特加 `id` 补齐再 `compose`。
- `Simulator().statevector` 与 qiskit 一样以 qubit 0 为最低位。逻辑下标 i 的振幅在物理下标
  Σ_q bit_q(i)·2^final_layout[q](下例的 `to_logical`);换回逻辑序后才能和精确解或别的线路比。

## 例:6 比特 TFIM 链的淬火动力学

H = −Σ Z_i Z_{i+1} − Σ X_i,初态 Néel |010101⟩,看交错磁化 m_s(t) = mean_q (−1)^q ⟨Z_q⟩。每个时间点按
dt=0.2 编译,与 `scipy.linalg.expm` 的精确解比较并给出态保真度,图存为 `tfim_quench.png`。

```python
import matplotlib.pyplot as plt
import numpy as np
from qiskit.quantum_info import SparsePauliOp
from scipy.linalg import expm
from quspect import QuantumCircuit, Simulator
from quspect.hamsim import compile_evolution
from quspect.transpiler import CompilationTarget

n = 6
H = [("ZZ", (i, i + 1), -1.0) for i in range(n - 1)] + [("X", (i,), -1.0) for i in range(n)]
line = CompilationTarget.from_coupling_map(n, [(i, i + 1) for i in range(n - 1)], native_gates={"cz", "rz", "sx", "x"})
neel = [q % 2 for q in range(n)]
Hm = SparsePauliOp.from_sparse_list(H, num_qubits=n).to_matrix()  # qubit 0 是最低位,与 quspect 相同
psi0 = np.eye(2**n, dtype=complex)[sum(b << q for q, b in enumerate(neel))]
idx = np.arange(2**n)

def to_logical(sv, layout):  # layout[q] = 逻辑比特 q 所在的物理比特
    return sv[sum(((idx >> q) & 1) << p for q, p in enumerate(layout))]

def staggered(psi):
    p = np.abs(psi) ** 2
    return float(np.mean([(-1) ** q * (p @ (1 - 2 * ((idx >> q) & 1))) for q in range(n)]))

sim, ts, mc = Simulator(seed=1), 0.2 * np.arange(1, 11), []
for k, t in enumerate(ts, 1):
    res = compile_evolution(H, t, line, steps=k, order=2, seed=7)  # dt = 0.2
    qc = QuantumCircuit()
    for p in range(line.num_qubits):
        qc.id(p)  # 补齐空闲的高位物理比特
    for q in np.flatnonzero(neel):
        qc.x(res.initial_layout[q])  # 初态门加在 initial_layout 上
    qc = qc.compose(res.circuit, list(range(res.circuit.num_qubits)))
    psi = to_logical(sim.statevector(qc), res.final_layout)
    exact = expm(-1j * t * Hm) @ psi0
    mc.append(staggered(psi))
    if k % 2 == 0:
        print(f"t={t:.1f} cz={res.two_qubit_gates:3d} m_s={mc[-1]:+.3f} exact={staggered(exact):+.3f} "
              f"fidelity={abs(np.vdot(exact, psi)) ** 2:.4f} final_layout={res.final_layout}")

fine = np.linspace(0, 2, 41)
plt.plot(fine, [staggered(expm(-1j * t * Hm) @ psi0) for t in fine], "-", label="exact (expm)")
plt.plot(ts, mc, "o", label="compiled, order 2, dt=0.2")
plt.xlabel("t"); plt.ylabel("staggered magnetization"); plt.legend()
plt.savefig("tfim_quench.png", dpi=120)
```

时间扫描时每个 t 单独编译(步数随 t 增长)。若只用固定 dt 的一步线路反复叠加,要先确认它的
`initial_layout == final_layout`(或传 `finalize_permutation=False`),否则每次叠加都要换比特。

## 步数、误差与双比特门数

```python
from quspect.hamsim import compile_evolution
from quspect.transpiler import CompilationTarget

n = 6
H = [("ZZ", (i, i + 1), -1.0) for i in range(n - 1)] + [("X", (i,), -1.0) for i in range(n)]
line = CompilationTarget.from_coupling_map(n, [(i, i + 1) for i in range(n - 1)], native_gates={"cz", "rz", "sx", "x"})
tool = dict(block_steps=1, ladder_level=1, term_order_cost="estimate")  # 工具的固定设置
print("order  eps    steps  cz(default)  cz(tool settings)")
for order in (2, 4):
    for eps in (1e-1, 1e-2):
        a = compile_evolution(H, 2.0, line, eps=eps, order=order, seed=7)
        b = compile_evolution(H, 2.0, line, eps=eps, order=order, seed=7, **tool)
        print(f"{order:5d}  {eps:.0e}  {a.steps:5d}  {a.two_qubit_gates:11d}  {b.two_qubit_gates:17d}")
```

本机实测的编译时间(估预算用,机器间可差一倍):

- `"state"` 的步数搜索随比特数指数增长(Heisenberg 链、order 2、eps=1e-2):12 比特 0.6 s、14 比特
  2.9 s、16 比特 13 s,16 比特整次编译约 15 s。超过 16 比特只能用 `"bound"` 或直接给 `steps`。
- 大公式整体编译、ladder 走 level 2 很慢:12 比特 Heisenberg 链、20 步、order 4 默认 33.7 s,
  `block_steps=1, ladder_level=1` 5.0 s,双比特门数相同(6003)。先用快设置定步数,再对选定点跑默认。
- 6 比特 order 1、eps=1e-2 要 252 步,默认编译约 23 s;order 1 只用于对照。

**项序**改变 Trotter 误差,也改变并行度。6 比特 Heisenberg 链(每条边 XX+YY+ZZ)、t=1、eps=1e-2、线形
拓扑:`"input"`(按边排)17 步、411 个 CZ、双比特深度 411(完全串行);`"support"` 16 步、246 个 CZ、
深度 99。`term_order="auto"` 选出 `"support"`,`term_order_table` 列出两者的 `(steps, error, cz)`。
最近邻链、格点模型先试 `"support"`。

## 与 qiskit 对照

同一个乘积公式(Strang、相同项序)在 qiskit 里是 `PauliEvolutionGate` + `SuzukiTrotter(order=2)`。
下例是 2×3 格点上的 TFIM 编到 6 比特线形拓扑,先核对两边实现的是同一个态,再比 CZ 数。

```python
import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import PauliEvolutionGate
from qiskit.quantum_info import SparsePauliOp, Statevector
from qiskit.synthesis import SuzukiTrotter
from qiskit.transpiler import CouplingMap
from quspect import Simulator
from quspect.hamsim import compile_evolution
from quspect.transpiler import CompilationTarget

n, t, steps = 6, 1.0, 4
lattice = [(0, 1), (1, 2), (3, 4), (4, 5), (0, 3), (1, 4), (2, 5)]
H = [("ZZ", e, 1.0) for e in lattice] + [("X", (q,), 0.8) for q in range(n)]
basis = ["cz", "rz", "sx", "x"]
line = CompilationTarget.from_coupling_map(n, [(i, i + 1) for i in range(n - 1)], native_gates=set(basis))
res = compile_evolution(H, t, line, steps=steps, order=2, seed=7)
idx = np.arange(2**n)
sv = Simulator(seed=1).statevector(res.circuit)
psi = sv[sum(((idx >> q) & 1) << p for q, p in enumerate(res.final_layout))]  # 换回逻辑序
evo = QuantumCircuit(n)
evo.append(PauliEvolutionGate(SparsePauliOp.from_sparse_list(H, num_qubits=n), time=t,
                              synthesis=SuzukiTrotter(order=2, reps=steps)), range(n))
ref = Statevector(evo.decompose()).data  # Statevector(evo) 会算精确 exp(-iHt),不是 Trotter 公式
routed = transpile(evo, coupling_map=CouplingMap.from_line(n), basis_gates=basis,
                   optimization_level=3, seed_transpiler=7)
print("same state:", round(abs(np.vdot(ref, psi)) ** 2, 10))
print("cz quspect", res.two_qubit_gates, res.method, res.candidates, "| qiskit", routed.count_ops().get("cz", 0))
```

实测这个例子 QuSpect 61 个 CZ(network),qiskit 148;最近邻链两者相当(Heisenberg 链 `"support"`
项序都是 246)。比较时用同一公式、同一门集、同一拓扑,先核对态(重叠应为 1)。

## 底层函数

- `product_formula(terms, t, steps, order)` 旋转序列(相邻同项已合并);`one_step(terms, dt, order)` 一步;
  `order_terms(terms, "input" | "support")` 重排;`select_term_order(h, t, eps, order, target=, cost=)` 选序。
- `state_error(n, terms, t, rotations)` 模拟态误差(≤16 比特);`commutator_bound(n, terms, t, steps, order)`
  对易子上界(order 1、2)。下例 10 步时上界是实际态误差的 14–17 倍。
- `ladder_circuit(rotations, n)` 教科书线路(逻辑比特,未映射);`synthesize_network(rotations, num_physical,
  edges, layout)` 网络综合,返回 `NetworkCircuit`(`circuit`、`num_cx`、`final_permutation`)。

```python
from quspect.hamsim import (commutator_bound, ladder_circuit, order_terms, pauli_terms, product_formula,
                            state_error, synthesize_network)

n = 6
H = [(p + p, (i, i + 1), 1.0) for i in range(n - 1) for p in "XYZ"]
edges = [(i, i + 1) for i in range(n - 1)]
_, terms = pauli_terms(H)
for name in ("input", "support"):
    ts = order_terms(terms, name)
    rot = product_formula(ts, 1.0, 10, 2)
    print(name, len(rot), f"state={state_error(n, ts, 1.0, rot):.4f}", f"bound={commutator_bound(n, ts, 1.0, 10, 2):.3f}")
one = product_formula(order_terms(terms, "support"), 0.1, 1, 2)
ladder_cx = sum(i.gate.name == "cx" for i in ladder_circuit(one, n).instructions)
net = synthesize_network(one, n, edges, list(range(n)))
print("one step: ladder cx", ladder_cx, "| network cx", net.num_cx, "perm", net.final_permutation)
```

先检查本地 Python 包和资源限制。使用独立的工作区脚本计算并核对结果，说明版本和数据来源。
