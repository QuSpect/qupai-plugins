# 在本地环境中编译和分析线路

用 quspect 0.6.4 的 `transpile()`、SABRE、两比特综合、DAG pass 和 IR 在本地环境编译和分析线路。
`transpile_circuit` / `optimize_circuit` 的固定选项够用时用工具;这里只写工具做不到的:任意门集与
优化级别、候选比较、一致性检验、与 Qiskit 对照、矩阵综合、自选 pass。

## 目标与 transpile()

```python
from quspect import QuantumCircuit
from quspect.transpiler import CompilationTarget, transpile

line = [(q, q + 1) for q in range(5)]  # 边无向,(a, b) 与 (b, a) 相同
target = CompilationTarget.from_coupling_map(6, line, native_gates={"cz", "rz", "sx", "x"})
qc = QuantumCircuit(name="fanout").h(0)
for q in range(1, 5):
    qc.cx(0, q)
qc.measure_all()
for level in range(4):
    s = transpile(qc, target, optimization_level=level, seed=0).stats
    print(level, s.two_qubit_gates, s.two_qubit_depth, s.depth, s.num_swaps, s.selected)
weak = QuantumCircuit().h(0).h(1).h(2).cp(0.01, 0, 2).cx(0, 1).ry(0.3, 1)
for degree in (1.0, 0.999):
    s = transpile(weak, target, seed=0, approximation_degree=degree).stats
    print(degree, s.two_qubit_gates, s.approximated_operations, f"{s.approximation_error:.1e}")
```

- `native_gates` 属于目标,不是 `transpile()` 的参数:要一个 CZ 类纠缠门(`cz`、`cx` 或
  `register_entangler` 注册的)加通用单比特门(`{rz, sx, x}`、`{rz, h}`、`{rz, rx}`、`{rz, u3}`);
  不给时不做门分解,单比特段融合成 `u3`。
- 级别:`0` 分解 → SABRE → 分解,不优化。`1` 加自逆门消去、两比特块合并、低伸缩布局、单比特最小化,
  快。`2`(默认)再加三比特块重综合、相位折叠、置换与镜像门感知路由、SWAP 窗口精确重路由、路由后
  DAG 优化,但不保证比 1 级少(20 比特随机线路实测 161 对 159 个 CZ)。`3` 再加多候选搜索(布局 ×
  路由种子、对易感知、一条全局 beam 搜索路由,给了 `time_limit` 时不跑;0.6.3 起路由后还把 CNOT/相位区域按耦合图重新综合),按(两比特门, 两比特深度, 总门数)选,同 `seed` 下两比特门不多于 1 级和 2 级。
- `seed`:同 seed 同结果。`initial_layout[logical] = physical`:固定起点,关掉布局搜索。`iter_num`:
  SABRE 前后向精炼轮数(默认 3)。`layout_trials`、`swap_trials`、`max_evaluations`、`work_limit`:3 级
  的搜索量(`work_limit` 默认 3 000 000 单位,约 1–3 s)。`time_limit`:3 级路由的墙钟上限,**结果不再
  可复现**,要复现只用 `work_limit`。`elide_permutations`(默认 True):SWAP 等价块和末尾路由 SWAP
  吸收进 `final_layout`。`exact_layout`:先试无 SWAP 的 VF2++ 布局。`depth_weight`:3 级用两比特门换
  两比特深度。
- `approximation_degree`:默认 1.0 只容 1e-12 的平均门不保真度,`None` 关闭,更小则允许用近似减少
  两比特门;`stats.approximation_error` 是输出与输入之差(算子范数、不计全局相位)的上界。

## 读 TranspileResult,检验一致性

- `circuit`:物理比特空间,两比特门都在耦合边上;宽度是用到的最大物理下标 + 1,不是设备大小。
- `initial_layout[q]` / `final_layout[q]`:逻辑比特 q 开始 / 结束时所在的物理比特。测量保留原来的
  经典位,所以 counts 键仍按逻辑经典位排;态矢量要按 `final_layout` 换算。
- `wire_circuit` / `wire_layout`:同一线路在线空间,线 w 固定在物理 `wire_layout[w]`,逻辑线在前、
  路由借用的空闲比特在后。大设备上模拟或导出时用它,宽度紧凑。
- `stats`:`two_qubit_gates`、`two_qubit_depth`、`total_gates`(不含测量)、`depth`(含测量)、
  `num_swaps`(被选路由插入的 SWAP,分解前计)、`selected`、`candidate_scores`(每个完整评估候选的
  `(label, 两比特门, 两比特深度, 总门数)`)、`num_candidates`、`approximation_error`、`seconds`。
- 编译结果不保留线路名;barrier 和噪声信道保留(0.6.3 起),落在各自的线被路由到的物理比特上;未绑定的 `Parameter` 原样保留。

`check_compilation_consistency(circuit, compiler=...)` 做两项检查:导出 QASM 让 Qiskit 求态矢量、与
QuSpect 比;编译前后的态矢量比。末尾测量先去掉;噪声、中途测量、未绑定参数被拒;需要 qiskit。
`compiler` 要返回**整个** `TranspileResult` 才会按 `final_layout` 比较;只返回 `.circuit` 时逐比特比,
正确但被置换的输出判为不一致。比的是从 |0…0⟩ 出发的态,不是整个酉矩阵。

```python
from dataclasses import replace
from quspect import QuantumCircuit
from quspect.transpiler import CompilationTarget, transpile, check_compilation_consistency

qc = QuantumCircuit(name="star").ry(0.4, 0).ry(0.9, 1).ry(1.3, 2).ry(1.9, 3)
qc.cx(0, 1).cx(0, 2).cx(0, 3).measure_all()
small = CompilationTarget.from_coupling_map(4, [(0, 1), (1, 2), (2, 3)], native_gates={"cz", "rz", "sx", "x"})
whole = check_compilation_consistency(qc, compiler=lambda c: transpile(c, small, seed=0))
bare = check_compilation_consistency(qc, compiler=lambda c: transpile(c, small, seed=0).circuit)
print("whole", whole.consistent, round(whole.compilation_fidelity, 6), whole.final_layout)
print("bare ", bare.compilation_consistent, round(bare.compilation_fidelity, 6))

big = CompilationTarget.from_coupling_map(40, [(q, q + 1) for q in range(39)], native_gates={"cz", "rz", "sx", "x"})
res = transpile(qc, big, seed=0, initial_layout=[30, 31, 32, 33])
print("layout", res.initial_layout, "->", res.final_layout, "width", res.circuit.num_qubits,
      "wire width", res.wire_circuit.num_qubits)
print("(physical, clbit)", [(q, c) for i in res.circuit if i.is_measure for q, c in zip(i.qubits, i.clbits)])
def in_wire_space(c):  # 物理下标到 33:直接比要 2^34 的态矢量,换到线空间
    r = transpile(c, big, seed=0, initial_layout=[30, 31, 32, 33])
    return replace(r, circuit=r.wire_circuit, final_layout=[r.wire_layout.index(p) for p in r.final_layout])
print("wire", check_compilation_consistency(qc, compiler=in_wire_space).consistent)
```

## 0.6.3 起能编的门集,和编译后还在的噪声信道

```python
from quspect import QuantumCircuit
from quspect.noise import depolarizing_model
from quspect.transpiler import CompilationTarget, transpile

for gates in ({"cz", "u3"}, {"cz", "rz", "u3"}, {"cz", "rx", "ry"}, {"cz", "rx", "ry", "rz"}):
    target = CompilationTarget.from_coupling_map(2, [(0, 1)], native_gates=gates)
    try:
        res = transpile(QuantumCircuit().t(0).cx(0, 1), target, seed=0)
        print(sorted(gates), "ok", sorted({i.gate.name for i in res.circuit if i.is_gate}))
    except ValueError as err:
        print(sorted(gates), "ValueError:", str(err)[:60])
noisy = QuantumCircuit().h(0).depolarize(0.05, 0).cx(0, 1)
res = transpile(noisy, CompilationTarget.from_coupling_map(2, [(0, 1)], native_gates={"cz", "rz", "sx", "x"}), seed=0)
print("channels in/out", sum(i.is_channel for i in noisy), sum(i.is_channel for i in res.circuit))
print("re-added", sum(i.is_channel for i in depolarizing_model(0.001, 0.01).apply(res.circuit)))
```

四个门集都打印 `ok`:单比特门只有 `u3`(或只有 `u2`)、`{rx, ry}` 从 0.6.3 起都能编译;0.6.2 里前者遇到
对角段(`t`、`s`、`rz`)报 `Cannot express a single-qubit run`,后者被拒。`channels in/out` 是 `1 1`:
`transpile()` 把噪声信道带过路由(0.6.2 悄悄丢掉)。要在编译后的物理比特上按模型加噪声,仍然是编译理想
线路再 `model.apply`(见 `references/simulate.md`);已经带信道的线路再套模型会两份都在。

## 与 Qiskit 公平对比

同一耦合图(Qiskit 的 `CouplingMap` 有向,要 `make_symmetric()`)、同一门集、同一优化级别、都固定
种子,两边都只数作用在两个比特上的门(Qiskit 侧排除 `barrier`)。报结果时给出线路族、规模、种子数
和两边版本;几个种子代表不了一般情况。

```python
from qiskit import qasm2, transpile as qiskit_transpile
from qiskit.transpiler import CouplingMap
from quspect.ir import QASM2Exporter
from quspect.transpiler import CompilationTarget, transpile, generate_random_circuit

edges = [(q, q + 1) for q in range(9) if q % 3 != 2] + [(q, q + 3) for q in range(6)]  # 3x3 网格
basis = ["cz", "rz", "sx", "x"]
target = CompilationTarget.from_coupling_map(9, edges, native_gates=set(basis))
cmap = CouplingMap(edges)
cmap.make_symmetric()
for seed in range(3):
    qc = generate_random_circuit(8, 12, seed=seed)
    ours = transpile(qc, target, optimization_level=3, seed=0).circuit
    loaded = qasm2.loads(QASM2Exporter().export(qc), custom_instructions=qasm2.LEGACY_CUSTOM_INSTRUCTIONS)
    theirs = qiskit_transpile(loaded, coupling_map=cmap, basis_gates=basis, optimization_level=3, seed_transpiler=0)
    n_ours = sum(1 for i in ours if i.is_gate and len(i.qubits) == 2)
    n_theirs = sum(1 for i in theirs.data if i.operation.num_qubits == 2 and i.operation.name != "barrier")
    print(seed, "quspect", n_ours, "qiskit", n_theirs)
```

## 直接用 SABRE 与随机基准

`SABRE(target).solve(qc, seed=..., initial_mapping=..., elide_permutations=...)` 只做布局和路由,返回
`(线空间线路, initial_mapping, final_mapping)`,映射都是 `[线] = 物理`;门不分解,`swap` 原样插入。
`generate_random_circuit(n, depth, seed=..., two_qubit_probability=0.35)` 给可复现、无测量、能导出
QASM 的随机线路;它自己也放 `swap`,数插入的 SWAP 要减去输入里的。

```python
from quspect.transpiler import CompilationTarget, SABRE, generate_random_circuit

target = CompilationTarget.from_coupling_map(6, [(q, q + 1) for q in range(5)])
qc = generate_random_circuit(6, 8, seed=1, two_qubit_probability=0.6)
routed, pi0, pi_final = SABRE(target).solve(qc, seed=0, elide_permutations=False)
swaps = lambda c: sum(1 for i in c if i.is_gate and i.gate.name == "swap")
print("inserted swaps", swaps(routed) - swaps(qc), "pi0", pi0, "final", pi_final)
```

## 两比特综合与门矩阵

`quspect.synthesis`:`kak_decompose(U)`(`a, b, c`、`k1l k1r k2l k2r`、`unitary()`)、
`weyl_coordinates(U)`(Weyl 室 π/4 ≥ a ≥ b ≥ |c|)、`num_cz_required(U)`(0–3,按坐标读出的下界)、
`synthesize_two_qubit(U, basis=TwoQubitBasis("cx", "zsx"))`(默认 `cz` + `{rz, h, x}`);
`quspect.gates.gate_matrix(gate)` 给门矩阵。**比特序**:这些 4×4 矩阵是大端,q0 是最高位(|q0 q1⟩,
`gate_matrix(CX)` 的控制位在高位);QuSpect 态矢量和 Qiskit `Operator` 是小端,所以综合线路的
`Operator` 要 `reverse_qargs()` 才等于 U。

```python
from collections import Counter
import numpy as np
from qiskit import qasm2
from qiskit.quantum_info import Operator
from scipy.stats import unitary_group
from quspect.gates import gate_matrix
from quspect.gates.parameterized import CP
from quspect.gates.standard import CX, SWAP
from quspect.ir import QASM2Exporter
from quspect.synthesis import TwoQubitBasis, num_cz_required, synthesize_two_qubit, weyl_coordinates

for name, u in [("cx", gate_matrix(CX)), ("cp(0.5)", gate_matrix(CP.with_params(0.5))), ("swap", gate_matrix(SWAP))]:
    print(name, np.round(weyl_coordinates(u), 4), num_cz_required(u))
u = unitary_group.rvs(4, random_state=7)
for basis in (None, TwoQubitBasis("cx", "zsx")):
    c = synthesize_two_qubit(u, basis=basis)
    qk = qasm2.loads(QASM2Exporter().export(c), custom_instructions=qasm2.LEGACY_CUSTOM_INSTRUCTIONS)
    v = Operator(qk).reverse_qargs().data
    phase = np.vdot(v.ravel(), u.ravel()) / abs(np.vdot(v.ravel(), u.ravel()))
    print(dict(Counter(i.gate.name for i in c)), "equal up to phase:", np.allclose(phase * v, u, atol=1e-8))
```

`register_entangler(name, matrix)` 注册 CZ 类原生门(如 ECR),之后 `native_gates={"ecr", "rz", "sx", "x"}`
能编译和计数;但 0.6.4 的模拟器和 QASM 导出仍不认识这个门名,验证正确性用 `cz`/`cx` 目标。

## DAG pass

```python
from quspect import QuantumCircuit
from quspect.dag import DAGToCircuitCompiler
from quspect.dag.passes import (EliminateDiagonalBeforeMeasurement, GateCancellation, PassManager,
                                RemoveIdentityGates, RotationMerging, SingleQubitGateFusion)
from quspect.simulation import Simulator

qc = QuantumCircuit(name="redundant").h(0).h(0).cx(0, 1).cx(0, 1)
qc.rz(0.2, 1).rz(0.3, 1).rz(-0.5, 1).x(2).rx(0.1, 2).ry(0.4, 2).cx(1, 2).t(2).rz(0.7, 2).measure_all()
pm = PassManager([GateCancellation(), RotationMerging(), RemoveIdentityGates(),
                  EliminateDiagonalBeforeMeasurement(), SingleQubitGateFusion()])
out = DAGToCircuitCompiler.compile(pm.run(qc.to_dag(), max_iterations=5), name="opt")
print(len(qc), "->", len(out), [(i.gate.name if i.is_gate else "measure", i.qubits) for i in out])
print(Simulator(seed=1).run(qc, shots=2000).counts, Simulator(seed=1).run(out, shots=2000).counts)
```

- `SingleQubitGateFusion` 放在 `EliminateDiagonalBeforeMeasurement` 前面时,测量前的 `t`/`rz` 先被融进
  `u3`,就认不出是对角门。后者只保测量分布、改变了态,之后别拿态矢量比。另有 `CommutationAnalysis`。
- `pm.run` 到 `max_iterations` 未收敛抛 `RuntimeError`;`pm.summary()` 列出各 pass 删掉的节点。

## IR:QASM、QSAL、分解

```python
from quspect import Parameter, QuantumCircuit
from quspect.ir import QASM2Exporter, decompose_circuit, dumps, loads, qasm2_loads

qc = QuantumCircuit(name="demo").h(0).sx(1).cu3(0.1, 0.2, 0.3, 0, 1).ccx(0, 1, 2).measure_all()
text = QASM2Exporter().export(qc)
back = qasm2_loads(text)
print(len(text.encode()), "bytes;", back.num_qubits, "qubits,", len(back), "instructions")
theta = Parameter("theta")
pc = QuantumCircuit(name="p").rx(2 * theta + 0.1, 0).depolarize(0.01, 0).cx(0, 1)
doc = loads(dumps(pc))  # QSAL 保留符号参数和噪声;loads 返回 QSALDocument
print(doc.name, doc.circuit.parameters, sum(i.is_channel for i in doc.circuit))
flat = decompose_circuit(qc, supported_gates={"cx", "h", "t", "tdg", "u3", "sx"})
print(sorted({i.gate.name for i in flat if i.is_gate}))  # 单遍,不递归:cu3 拆出的 p 还在
```

- QASM 2.0 表达不了噪声信道和未绑定参数(`ParameterizedGateError`),这时用 QSAL。`qasm2_loads`
  不恢复线路名;`measure_all()` 导出成逐比特 `measure`。
- `decompose_deep` 反复分解,但和 `decompose_circuit` 一样只按规则表改写,没有规则的门原样留下
  (`s`、`t` 不会变成 `rz`)。要落到某个原生门集用 `transpile()`。

先检查本地 Python 包和资源限制。使用独立的工作区脚本计算并核对结果，说明版本和数据来源。
