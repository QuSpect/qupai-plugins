# 在本地环境中模拟和分析线路

用 quspect 0.6.4 的 `QuantumCircuit`、`Simulator`、`DensityMatrixSimulator`、噪声模型和算符在本地环境模拟,
用于工具上限之外的规模、自定义噪声、算符矩阵与期望值、批量扫描和自己画图。比特序、内存与时间的
实测数字都在这里。

先检查本地 Python 包和资源限制。使用独立的工作区脚本计算并核对结果，说明版本和数据来源。

## QuantumCircuit

```python
from quspect import Parameter, QuantumCircuit
from quspect.simulation import Simulator

a, b = Parameter("a"), Parameter("b")
qc = QuantumCircuit(name="ansatz").ry(a, 0).rz(2 * a - b / 2 + 0.1, 1).cx(0, 1)  # 仿射表达式
print(qc.name, qc.num_qubits, sorted(p.name for p in qc.parameters))
bound = qc.bind_parameters({a: 0.3, b: 0.5})  # 返回新线路,必须绑定全部参数
print([(i.gate.name, i.gate.params) for i in bound])
wide = QuantumCircuit().h(0).id(4).measure([0], [2])  # 宽度由最大下标推断
print(wide.num_qubits, wide.num_clbits)
sub = QuantumCircuit().h(0).cx(0, 1)
big = QuantumCircuit(name="big").x(3).compose(sub, [3, 1])  # sub 的 q0→3、q1→1,返回新线路
print([(i.gate.name, i.qubits) for i in big])
u = QuantumCircuit().h(0).s(0).rx(0.3, 1).cx(0, 1)
echo = u.copy(name="echo").compose(u.dagger(), [0, 1])
print("U†U|00> amplitude", abs(Simulator().statevector(echo)[0]).round(6))
print(qc.draw())
```

- `QuantumCircuit(name=...)` 不收比特数;门方法链式返回自身;`copy()` 复制。
- `compose(other, qubits)`:`len(qubits)` 必须等于 `other.num_qubits`(other 用了 q2 就要给 3 个);
  `inplace=True` 改原线路。
- `dagger()` 反转所有指令,测量也会被挪到最前面:先对无测量的部分取 `dagger()` 再加测量。
- 两个参数相乘(`a * b`)抛 `TypeError`;参数只能仿射组合。`bind_parameters` 漏一个就 `ValueError`。
- SDK 的 `QuantumCircuit` 没有 `rzz/rxx/ryy`(工具的受限 `code` 才有),写 `cx(u, v).rz(θ, v).cx(u, v)`;
  反过来,SDK 有 `sx`、`sxdg`,受限 `code` 没有。

## Simulator 与比特序

```python
import numpy as np
from quspect import QuantumCircuit
from quspect.simulation import Simulator

qc = QuantumCircuit(name="x0").x(0).id(2)  # 3 比特,只翻 q0
sv = Simulator().statevector(qc)
print("statevector index", int(np.flatnonzero(sv)[0]))  # 1 = 0b001
print("counts", Simulator(seed=1).run(qc.copy().measure_all(), shots=10).counts)
print("q0 -> c2", Simulator(seed=1).run(qc.copy().measure([0, 1, 2], [2, 1, 0]), shots=10).counts)
r = Simulator(seed=7).run(QuantumCircuit().h(0).cx(0, 1).measure_all(), shots=1000)
print(r.counts, r.num_shots, r.most_frequent(), r.get_probability("11"))
print("no measurement:", Simulator().run(QuantumCircuit().h(0), shots=100).counts)
```

- 态矢量下标:第 q 位是 qubit q(q0 是最低位,小端,与 Qiskit 相同)。
- counts 键:从左数第 k 个字符是**经典位** k(c0 在最左),由 `measure(qubits, clbits)` 的映射决定;
  `measure_all()` 把 qubit q 测到 clbit q。所以 `measure_all` 时,counts 键 = 态矢量下标的二进制反转:
  `format(index, f"0{n}b")[::-1]`。同一个态,`x(0)` 在 3 比特上:下标 1,键 `"100"`。
- 无测量的线路 `run()` 不采样(`counts` 为空、`num_shots` 0),要振幅用 `statevector()`;末尾测量只演化
  一次再抽样;测量后还有门时每个 shot 重跑并坍缩。`statevector()` 忽略末尾测量,遇中途测量报错。
- 同一 `seed` 结果可复现;不给 seed 每次不同。`SimulationResult` 还有 `probabilities`、`top_outcomes(n)`、
  `get_count(key)`。

16 比特以上要大量 shots 时,自己从态矢量抽样(与 `measure_all` 的键一致):

```python
import time
import numpy as np
from quspect.simulation import Simulator
from quspect.transpiler import generate_random_circuit

def sample(sv, shots, seed=0):
    n = sv.size.bit_length() - 1
    p = np.abs(sv) ** 2
    idx, cnt = np.unique(np.random.default_rng(seed).choice(p.size, size=shots, p=p / p.sum()), return_counts=True)
    return {format(int(i), f"0{n}b")[::-1]: int(c) for i, c in zip(idx, cnt)}

qc = generate_random_circuit(16, 10, seed=0)  # 无测量
start = time.time(); sv = Simulator().statevector(qc); fast = sample(sv, 20000); t_fast = time.time() - start
start = time.time(); slow = Simulator(seed=0).run(qc.copy().measure_all(), shots=20000).counts; t_slow = time.time() - start
top = max(fast, key=fast.get)
expected = 20000 * abs(sv[int(top[::-1], 2)]) ** 2  # 键 → 下标:反转后按二进制读
print(f"numpy {t_fast:.2f}s, run {t_slow:.2f}s; {top}: {fast[top]} and {slow.get(top, 0)}, expected {expected:.0f}")
```

`SimulationResult.from_statevector(sv, shots, rng=...)` 做同样的事,但会补齐全部 2^n 个键,16 比特以上别用。

## 噪声

```python
from quspect import QuantumCircuit
from quspect.noise import AmplitudeDampingChannel, NoiseModel, depolarizing_model, thermal_relaxation_model
from quspect.simulation import DensityMatrixSimulator, Simulator

bell = QuantumCircuit(name="bell").h(0).cx(0, 1).measure_all()
noisy = depolarizing_model(0.01, 0.05).apply(bell)  # 1 比特门后 dp_1q,2 比特门后 2 比特 dp_2q
print([(i.channel.name, i.qubits) for i in noisy if i.is_channel])
print("density     ", DensityMatrixSimulator(seed=1).run(noisy, shots=2000).counts)
print("trajectories", Simulator(seed=1).run(noisy, shots=2000).counts)
model = NoiseModel(name="custom")
model.add_qubit_gate_error(AmplitudeDampingChannel(name="ad", num_qubits=1, gamma=0.02), [1], gate_num_qubits=2)
model.add_readout_error(0.03, 0.01)  # p(0|1), p(1|0),插在每个测量前
print([(i.channel.name, i.qubits) for i in model.apply(bell) if i.is_channel])
t1, t2 = {0: 50_000.0, 1: 40_000.0}, {0: 30_000.0, 1: 20_000.0}  # ns,T2 ≤ 2 T1
relax = thermal_relaxation_model(t1, t2, gate_time_1q=50.0, gate_time_2q=300.0)
rho = DensityMatrixSimulator().density_matrix(relax.apply(bell))
ideal = DensityMatrixSimulator().density_matrix(bell)
print(rho, rho.probabilities((0, 1)).round(4), "fidelity", round(rho.fidelity(ideal), 4))
damped = QuantumCircuit().x(0).amplitude_damp(0.3, 0)  # 线路自带的信道方法
print(DensityMatrixSimulator(seed=2).run(damped.copy().measure_all(), shots=1000).counts)
try:
    Simulator().statevector(damped)
except ValueError as err:
    print("statevector() on noise:", str(err)[:52])
print(DensityMatrixSimulator().density_matrix(damped).probabilities((0,)).round(3))
```

- 信道类(`quspect.noise`,构造都要 `name=`、`num_qubits=`):`DepolarizingChannel(p=)`(1 或 2 比特,
  ρ → (1−p)ρ + p·I/2^n)、`BitFlipChannel`、`PhaseFlipChannel`、`BitPhaseFlipChannel`、
  `PauliChannel(px=, py=, pz=)`、`AmplitudeDampingChannel(gamma=)`、`PhaseDampingChannel(gamma=)`、
  `GeneralizedAmplitudeDampingChannel`、`KrausChannel(kraus_ops=)`;都有 `kraus_operators()`。线路自带的
  信道方法:`bit_flip phase_flip bit_phase_flip depolarize pauli_error amplitude_damp phase_damp
  generalized_amplitude_damp`、`append_channel(channel, qubits)`。
- `NoiseModel` 的规则按添加顺序作用:`add_all_qubit_gate_error(ch, gate_names=, gate_num_qubits=,
  before_gate=)`、`add_qubit_gate_error(ch, qubits, ...)`(门碰到这些比特才加,1 比特信道只加在这些比特
  上)、`add_readout_error`、`add_thermal_relaxation(t1, t2, gate_time=)`、`add_rule(NoiseRule(...))`。
  1 比特信道配多比特门时每个比特各插一份。`model.apply(qc)` 与 `NoiseModelAdder(model).apply(qc)`
  相同,都返回新线路;barrier 和已有信道原样保留。
- `DensityMatrixSimulator().run` 精确算分布再多项式抽样,counts 含全部 2^(经典位) 个键(含 0);
  `density_matrix(qc)` 返回 `DensityMatrix`:`purity()`、`fidelity(other)`、`partial_trace(qubits)`
  (迹掉给定比特)、`probabilities(qubits)`(结果下标第 j 位是 `qubits[j]`)。0.6.4 仍没有公开的取整个矩阵的
  方法,要 numpy 数组用 `np.array(rho._data)`(私有属性)。
- `Simulator` / `MonteCarloSimulator`(同一实现)遇噪声每个 shot 一条轨迹。**`Simulator().statevector()`
  遇噪声信道报 `ValueError`**(0.6.3 起;0.6.2 不报错,返回一条随机轨迹):含噪线路要态就用
  `density_matrix()`,要某一条轨迹的态用 `run(..., save_statevector=True)`。
- `Simulator(seed=s)` 每次 `run` 结果相同;`run(..., seed=k)` 只换这一次的种子;不给种子的模拟器每次
  `run` 都不一样(0.6.3 起)。种子要是非负整数,`True`、负数被拒。
- 要编译后再加噪声:先 `transpile` 理想线路,再对 `res.circuit` 用 `model.apply`,噪声就落在物理比特上
  (0.6.3 起 `transpile` 会保留线路里已有的信道,所以别把已带信道的线路再套一次模型)。工具 `run_noisy_sampling` 只收受限 `code`:信道写成上面的信道方法(只有 1 比特的)。

## 算符与期望值

```python
from functools import reduce
import numpy as np
from qiskit.quantum_info import SparsePauliOp
from quspect import FermionOperator, QuantumCircuit, QubitOperator
from quspect.operators.transforms import bravyi_kitaev, jordan_wigner
from quspect.simulation import Simulator

PAULI = {"I": np.eye(2), "X": np.array([[0, 1], [1, 0]]), "Y": np.array([[0, -1j], [1j, 0]]), "Z": np.diag([1.0, -1.0])}

def to_matrix(op, n):  # 小端:qubit 0 是最右的张量因子,与 Simulator 态矢量一致
    m = np.zeros((2**n, 2**n), dtype=complex)
    for term, coeff in op.terms.items():
        on = dict(term)
        m += complex(coeff) * reduce(np.kron, [PAULI[on.get(q, "I")] for q in reversed(range(n))])
    return m

h = QubitOperator({((0, "Z"),): 0.5, ((0, "X"), (1, "X")): 0.25, (): -1.0})
same = SparsePauliOp.from_sparse_list([("Z", [0], 0.5), ("XX", [0, 1], 0.25), ("", [], -1.0)], num_qubits=2)
print(h, h.qubit_count(), "matches qiskit:", np.allclose(to_matrix(h, 2), same.to_matrix()))
sv = Simulator().statevector(QuantumCircuit().ry(0.7, 0).ry(1.1, 1))
print("<H> =", round(np.vdot(sv, to_matrix(h, 2) @ sv).real, 6),
      "exact", round(0.5 * np.cos(0.7) + 0.25 * np.sin(0.7) * np.sin(1.1) - 1, 6))
f = (FermionOperator.hopping_term(0, 1, coefficient=-1.0) + FermionOperator.number_operator(0, coefficient=0.5)
     + FermionOperator.coulomb_term(0, 1, 1, 0, coefficient=2.0))
jw, bk = jordan_wigner(f), bravyi_kitaev(f, n_qubits=2)
print(jw)
print(bk)
e_jw, e_bk = (np.linalg.eigvalsh(to_matrix(op, 2)) for op in (jw, bk))
print("spectrum", e_jw.round(6), "same under BK:", np.allclose(e_jw, e_bk))
```

- `QubitOperator({((q, "X"), ...): coeff})`,`()` 是恒等项;`from_pauli_string("XZ", 0.5, qubits=(2, 3))`
  (关键字是 `coefficient`,类文档里写的 `coeff=` 会报错);`terms` 是 dict;`qubit_count()` 是方法。
- `FermionOperator`:`(mode, 1)` 是 a†,`(mode, 0)` 是 a;`number_operator`、`hopping_term`(已含厄米共轭)、
  `coulomb_term(i, j, k, l)` = a†i a†j ak al;`normal_order()`、`simplify()`、`compress(tol=)`。
- 两种算符支持加减和乘标量;0.6.3 起 `QubitOperator` 之间可以用 `*` 相乘(Pauli 乘法,`X*Y = iZ`),
  `reverse_jordan_wigner(qubit_op)` 把 Jordan-Wigner 的结果变回费米子算符(0.6.2 抛
  `NotImplementedError`)。费米子算符之积仍用 `to_matrix` 的矩阵相乘。
- `jordan_wigner(f)` 按最高模式定比特数;`bravyi_kitaev(f, n_qubits=N)` 的编码依赖 N,同一计算里的所有
  算符要用同一个 N(与工具 `fermion_to_qubit` 的 `num_modes` 同一回事)。系数含符号参数先绑定。
- 稠密矩阵 4^n 个元素,`to_matrix` 适合 10–12 比特;更大用 `scipy.sparse` 或逐项算 Pauli 期望。
  变分目标(精确梯度、有限 shots)见 `references/variational.md`。

## 画图与文件

```python
import matplotlib.pyplot as plt
from quspect import QuantumCircuit
from quspect.noise import depolarizing_model
from quspect.simulation import DensityMatrixSimulator, Simulator
from quspect.visualization import compare_results, display_sampling, draw_svg_circuit

bell = QuantumCircuit(name="bell").h(0).cx(0, 1).measure_all()
draw_svg_circuit(bell).to_file("bell.svg")  # 同 bell.svg().to_file(...);style="light"/"dark"
ideal = Simulator(seed=1).run(bell, shots=1000)
noisy = DensityMatrixSimulator(seed=1).run(depolarizing_model(0.01, 0.05).apply(bell), shots=1000)
print(display_sampling(noisy, max_outcomes=4))  # 终端条形图 + 熵等统计
display_sampling(noisy).to_file("noisy.svg")
compare_results(ideal, noisy, label_a="ideal", label_b="noisy").to_file("compare.svg")
keys = sorted(set(ideal.counts) | set(noisy.counts))
xs = range(len(keys))
plt.bar([x - 0.2 for x in xs], [ideal.counts.get(k, 0) for k in keys], 0.4, label="ideal")
plt.bar([x + 0.2 for x in xs], [noisy.counts.get(k, 0) for k in keys], 0.4, label="noisy")
plt.xticks(list(xs), keys)
plt.xlabel("outcome (c0 leftmost)")
plt.ylabel("counts")
plt.legend()
plt.savefig("counts.png", dpi=150, bbox_inches="tight")
print("wrote bell.svg noisy.svg compare.svg counts.png")
```

- 这些都能在无显示环境用:SVG 是纯文本;matplotlib 无显示时用 Agg(必要时先 `matplotlib.use("Agg")`)。
  `qc.draw()` 给文本线路图。
用 `present` 交付保存的图表。
