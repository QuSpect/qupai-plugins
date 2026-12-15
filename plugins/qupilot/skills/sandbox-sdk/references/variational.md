# 本地环境中的变分算法(quspect 0.6.4 SDK)

`vqe_optimize` / `expectation_gradient` 的固定选项不够时,在本地环境用 `ObservableObjective` +
`AdjointEngine` / `SamplingEngine` 自写目标和优化循环。只做本地模拟与分析;
在工具上限内的 VQE/QAOA 仍走工具(`skill({"name":"variational"})`)。

## 什么时候离开工具

`vqe_optimize` 是 BFGS + 精确伴随梯度:至多 64 个参数、512 项、maxiter 500、23 比特(迭代多的优化约到 20)、35 秒。
在这些之内、只要最低能量与最优参数时用工具。改为本地计算的理由:换优化器(COBYLA、
SPSA、Adam)或多起点;超出上述上限;有限 shots 或含噪声的目标;能量地形、参数扫描、热启动、
逐层加深(QAOA p → p+1);同一个态上同时求多个观测量。

## 对象与形状

```text
ObservableObjective(带 Parameter、无测量的线路, {"名字": QubitOperator})
  AdjointEngine().compile(obj)                        -> PreparedObjective         精确值与梯度
  SamplingEngine(Simulator(seed=s), shots=N).compile(obj) -> PreparedSamplingObjective 有限 shots
  evaluate(x) -> ObjectiveEvaluation: values (M,), jacobian (M, P)
  evaluate_many(xs) -> ObjectiveSweep: values (B, M), jacobian (B, M, P), at(i)
```

- **编译一次**,循环里只调 `evaluate`。`evaluate_many` 在 Python 里逐点循环,省的是编译不是计算。
- `parameter_order` 是参数在线路里**首次出现**的顺序,不是字母序(已核对,两个引擎一致)。向量 x
  按它排;也可传 dict(键为 `Parameter` 或名字),必须恰好覆盖全部参数。`observable_order` 是传入
  dict 的顺序;用 `value(name)`、`derivative(name)` 取行。
- 编译前分解成 rx/ry/rz + 固定门:`p cp crx cry crz u1 u2 u3 cu3` 与仿射参数 `2*t - u + 0.1` 都有
  精确梯度(与中心差分相符到 1e-10)。两个参数相乘、测量、噪声信道都会被拒绝。
- SDK 的 `QuantumCircuit` 从 0.6.3 起有 `rzz/rxx/ryy`;变分引擎编译前只认上面那些门,带参的两比特 Pauli
  旋转在这里仍写成 `cx(u, v).rz(θ, v).cx(u, v)`。
- 观测量系数须为实数。内存约 (M+1)·2^n·16 字节,≥256 MB 时编译发 `ResourceWarning`;
  本机实测单观测量 22 比特一次 evaluate 约 0.3 秒。按本地可用内存留出余量。

```python
import numpy as np
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, QubitOperator

b, a = Parameter("b"), Parameter("a")
qc = QuantumCircuit(name="demo").ry(b, 0).ry(a, 1).cx(0, 1).crz(2 * a - b + 0.1, 0, 1)
energy = QubitOperator({(): -0.2, ((0, "Z"),): 0.7, ((0, "X"), (1, "X")): 0.3})
mag = QubitOperator({((0, "Z"),): 0.5, ((1, "Z"),): 0.5})
plan = AdjointEngine().compile(ObservableObjective(qc, {"energy": energy, "mag": mag}))
print([p.name for p in plan.parameter_order], plan.observable_order)  # ['b', 'a'] ('energy', 'mag')

x = np.array([0.4, -0.3])  # 按 parameter_order:b, a
ev = plan.evaluate(x)
print(ev.values.shape, ev.jacobian.shape)  # (2,) (2, 2)
assert np.allclose(plan.evaluate({"a": -0.3, b: 0.4}).values, ev.values)  # dict 形式
fd = [(plan.evaluate(x + 1e-6 * e).value("energy") - plan.evaluate(x - 1e-6 * e).value("energy")) / 2e-6
      for e in np.eye(2)]
print("max |adjoint - FD| =", f"{np.max(np.abs(ev.derivative('energy') - fd)):.1e}")
sweep = plan.evaluate_many(np.array([[0.0, 0.0], [0.4, -0.3], [1.0, 0.5]]))
print(sweep.values.shape, sweep.jacobian.shape, round(sweep.at(1).value("mag"), 6))
```

## 工具格式与 QubitOperator 互转

工具的哈密顿量是 `[{"pauli", "qubits", "coeff"}]`;`fermion_to_qubit` 返回 dict,取 `["paulis"]`,
复系数项另带 `coeff_imag`。本地环境中也可直接用 `quspect.operators.transforms` 的 `jordan_wigner` /
`bravyi_kitaev(op, n_qubits=N)`(BK 下同一计算的所有算符用同一个 N)。

```python
from quspect import FermionOperator, QubitOperator
from quspect.operators.transforms import jordan_wigner

def from_tool_terms(terms, tol=1e-12):
    """[{pauli, qubits, coeff[, coeff_imag]}] -> 实系数 QubitOperator;合并后仍有虚部就拒绝。"""
    op = QubitOperator()
    for t in terms:
        coeff = complex(t["coeff"], t.get("coeff_imag", 0.0))
        op = op + QubitOperator.from_pauli_string(t["pauli"], coeff, qubits=tuple(t["qubits"]))
    if any(abs(complex(c).imag) > tol for c in op.terms.values()):
        raise ValueError("算符不是厄米的:补上厄米共轭项")
    return QubitOperator({k: complex(c).real for k, c in op.terms.items()})

def to_tool_terms(op, tol=1e-12):
    """QubitOperator -> 工具格式(复系数带 coeff_imag,与 fermion_to_qubit 相同)。"""
    terms = []
    for k, c in op.terms.items():
        term = {"pauli": "".join(p for _, p in k), "qubits": [q for q, _ in k], "coeff": complex(c).real}
        if abs(complex(c).imag) > tol:
            term["coeff_imag"] = complex(c).imag
        terms.append(term)
    return terms

tool_json = [{"pauli": "", "qubits": [], "coeff": 0.25}, {"pauli": "Z", "qubits": [0], "coeff": -0.25},
             {"pauli": "XX", "qubits": [0, 1], "coeff": -0.5}, {"pauli": "YY", "qubits": [0, 1], "coeff": -0.5}]
fermion = FermionOperator.hopping_term(0, 1, coefficient=-1.0) + FermionOperator.number_operator(0, 0.5)
from_fermion = from_tool_terms(to_tool_terms(jordan_wigner(fermion)))
print(from_tool_terms(tool_json) == from_fermion, len(to_tool_terms(from_fermion)))  # True 4
```

## VQE:多起点 BFGS、COBYLA 与精确对角化

小体系用 qiskit 的 `SparsePauliOp` 转稠密矩阵做独立基线:它也是 q0 = 最低位,与
`Simulator.statevector` 的下标一致(已核对)。

```python
import numpy as np
from qiskit.quantum_info import SparsePauliOp
from scipy.optimize import minimize
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, QubitOperator

n = 4  # 开边界 Heisenberg 链 H = Σ (XX + YY + ZZ)
H = QubitOperator({((q, P), (q + 1, P)): 1.0 for q in range(n - 1) for P in "XYZ"})

def dense(op, n):
    terms = [("".join(p for _, p in k), [q for q, _ in k], complex(c)) for k, c in op.terms.items()]
    return SparsePauliOp.from_sparse_list(terms, num_qubits=n).to_matrix()

qc = QuantumCircuit(name="hea_3")
for q in range(1, n, 2):
    qc.x(q)  # Néel 起点
for layer in range(3):
    for q in range(n):
        qc.ry(Parameter(f"y{layer}_{q}"), q).rz(Parameter(f"z{layer}_{q}"), q)
    for q in range(n - 1):
        qc.cx(q, q + 1)
for q in range(n):
    qc.ry(Parameter(f"yf_{q}"), q)

plan = AdjointEngine().compile(ObservableObjective(qc, {"energy": H}))
P = len(plan.parameter_order)
def energy_and_grad(x):  # 一次 evaluate 同时给值和梯度
    ev = plan.evaluate(x)
    return ev.value("energy"), ev.derivative("energy")

rng = np.random.default_rng(7)
runs = [minimize(energy_and_grad, rng.uniform(-0.3, 0.3, P), jac=True, method="BFGS") for _ in range(4)]
best = min(runs, key=lambda r: r.fun)
cobyla = minimize(lambda x: plan.evaluate(x).value(), rng.uniform(-0.3, 0.3, P), method="COBYLA",
                  options={"maxiter": 2000})
exact = np.linalg.eigvalsh(dense(H, n))[0]
print(f"P={P} BFGS {best.fun:.6f} ({best.nit} it)  COBYLA {cobyla.fun:.4f} ({cobyla.nfev} evals)  exact {exact:.6f}")
```

报告「该 ansatz 下找到的最低能量」,连同多起点的分散。用 `vqe_optimize` 的结果热启动时,
按 `parameter_order` 的名字从 `optimal_parameters` 取值组成 x0。

## 有限 shots:SamplingEngine

- 接口与伴随引擎相同,metadata 的 `differentiation` 是 `parameter-shift`。本地环境中 backend 只用本地 `Simulator`。
- 每点实验数 = `num_measurement_groups × (1 + 2 × 分解后带参旋转出现次数)`(`num_experiments_per_point`),
  crx/cp 分解后出现次数更多。只要值(SPSA、COBYLA)时,绑定参数后编译无参目标,每点只跑 groups 个实验。
- `Simulator(seed=s)` 每次 `run` 都从同一个种子开始,同一点重复估计得到**完全相同**的数;
  要独立重复(估方差、误差棒),每次换 seed。
- 含噪声目标:两个引擎都拒绝噪声信道;按 `references/simulate.md` 用噪声模型自写目标,配 SPSA/COBYLA。

```python
import numpy as np
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, QubitOperator
from quspect import SamplingEngine, Simulator

H = QubitOperator({((0, "Z"), (1, "Z")): -1.0, ((0, "X"),): -0.8, ((1, "X"),): -0.8})
a, b, c, d = (Parameter(s) for s in "abcd")
qc = QuantumCircuit(name="ansatz").ry(a, 0).ry(b, 1).cx(0, 1).ry(c, 0).ry(d, 1)
objective = ObservableObjective(qc, {"energy": H})
exact = AdjointEngine().compile(objective)  # 只用来给最终参数打分
shots = SamplingEngine(Simulator(seed=11), shots=2000).compile(objective)
print(shots.num_measurement_groups, shots.num_experiments_per_point)  # 2 18

rng = np.random.default_rng(3)
x, m, v = rng.uniform(-0.3, 0.3, 4), np.zeros(4), np.zeros(4)
for k in range(1, 61):  # Adam,用参数平移梯度
    g = shots.evaluate(x).derivative("energy")
    m, v = 0.9 * m + 0.1 * g, 0.999 * v + 0.001 * g * g
    x = x - 0.1 * (m / (1 - 0.9**k)) / (np.sqrt(v / (1 - 0.999**k)) + 1e-8)
print("Adam  exact energy at result:", round(exact.evaluate(x).value(), 4))

value_engine = SamplingEngine(Simulator(seed=11), shots=2000)
def shot_value(x):  # 无参目标:每点只跑 2 个实验
    bound = qc.bind_parameters(dict(zip(exact.parameter_order, x)))
    return value_engine.compile(ObservableObjective(bound, {"energy": H})).evaluate([]).value()

x = rng.uniform(-0.3, 0.3, 4)
for k in range(1, 201):  # SPSA,只用值
    ak, ck, delta = 0.6 / (k + 10) ** 0.602, 0.2 / k**0.101, rng.choice([-1.0, 1.0], 4)
    x = x - ak * (shot_value(x + ck * delta) - shot_value(x - ck * delta)) / (2 * ck) * delta
print("SPSA  exact energy at result:", round(exact.evaluate(x).value(), 4), "(ground -1.8868)")
```

## QAOA Max-Cut:地形、热启动、逐层加深、解码

最大化割值 C 就最小化 `-C`,值和梯度**一起取负**。新层从 γ=β=0 起步恰好是驻点(已核对:p=2 的
BFGS 0 步就停在 p=1 的值),所以用插值把上一层的参数铺到 p 层。

```python
import matplotlib.pyplot as plt
import numpy as np
from scipy.optimize import minimize
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, QubitOperator, Simulator

n = 6
edges = [(0, 1, 1.0), (1, 2, 2.0), (2, 3, 1.0), (3, 4, 1.5), (4, 5, 1.0), (5, 0, 2.0), (0, 3, 1.0), (1, 4, 0.5)]
cut_op = QubitOperator({(): sum(w for *_, w in edges) / 2})
for u, v, w in edges:  # C = Σ w (1 - Z_u Z_v) / 2
    cut_op = cut_op - QubitOperator({((u, "Z"), (v, "Z")): w / 2})

def qaoa(p):
    qc = QuantumCircuit(name=f"qaoa_p{p}")
    for q in range(n):
        qc.h(q)
    for layer in range(p):
        g, b = Parameter(f"gamma_{layer}"), Parameter(f"beta_{layer}")
        for u, v, w in edges:
            qc.cx(u, v).rz(-w * g, v).cx(u, v)
        for q in range(n):
            qc.rx(2 * b, q)
    return AdjointEngine().compile(ObservableObjective(qc, {"cut": cut_op})), qc

plan, circuit = qaoa(1)  # p=1 地形:41×41 网格一次 evaluate_many
G, B = np.meshgrid(np.linspace(-np.pi / 2, np.pi / 2, 41), np.linspace(-np.pi / 4, np.pi / 4, 41), indexing="ij")
land = plan.evaluate_many(np.column_stack([G.ravel(), B.ravel()])).values[:, 0].reshape(G.shape)
plt.contourf(G, B, land, levels=30); plt.xlabel("gamma_0"); plt.ylabel("beta_0"); plt.colorbar(label="<C>")
plt.savefig("qaoa_p1_landscape.png", dpi=120)
gammas, betas = np.array([G.flat[land.argmax()]]), np.array([B.flat[land.argmax()]])  # 网格最优点热启动

for p in (1, 2, 3):
    if p > 1:  # 插值加深:旧参数按层位置线性铺到 p 层
        old, new = np.linspace(0, 1, p - 1), np.linspace(0, 1, p)
        gammas, betas = np.interp(new, old, gammas), np.interp(new, old, betas)
        plan, circuit = qaoa(p)
    start = {**{f"gamma_{k}": g for k, g in enumerate(gammas)}, **{f"beta_{k}": b for k, b in enumerate(betas)}}
    names = [prm.name for prm in plan.parameter_order]
    def loss(x):
        ev = plan.evaluate(x)
        return -ev.value("cut"), -ev.derivative("cut")
    res = minimize(loss, np.array([start[nm] for nm in names]), jac=True, method="BFGS")
    best = dict(zip(names, res.x))
    gammas, betas = (np.array([best[f"{s}_{k}"] for k in range(p)]) for s in ("gamma", "beta"))
    print(f"p={p} <C>={-res.fun:.4f} ({res.nit} it)")

probs = np.abs(Simulator().statevector(circuit.bind_parameters({Parameter(k): v for k, v in best.items()}))) ** 2
cut = lambda bits: sum(w for u, v, w in edges if bits[u] != bits[v])
for index in np.argsort(probs)[::-1][:4]:
    bits = [(int(index) >> q) & 1 for q in range(n)]  # 下标第 q 位是 qubit q
    print("".join(map(str, bits)), f"prob={probs[index]:.3f}", "cut", cut(bits))  # 第 q 个字符 = qubit q
print("brute-force max cut:", max(cut(bits) for bits in (np.arange(2**n)[:, None] >> np.arange(n)) & 1))

code = f'''from quspect import QuantumCircuit

edges = {edges!r}
gammas = {[round(float(g), 6) for g in gammas]!r}
betas = {[round(float(b), 6) for b in betas]!r}
qc = QuantumCircuit(name="qaoa_p3_final")
for q in range({n}):
    qc.h(q)
for g, b in zip(gammas, betas):
    for u, v, w in edges:
        qc.cx(u, v).rz(-w * g, v).cx(u, v)
    for q in range({n}):
        qc.rx(2 * b, q)
qc.measure_all()
'''
namespace = {}
exec(code, namespace)  # 受限代码也是合法的 SDK 代码:先核对它就是优化出的那个态
check = np.abs(Simulator().statevector(namespace["qc"])) ** 2
print("code matches optimum:", bool(np.allclose(check, probs, atol=1e-5)))
with open("qaoa_final_code.py", "w") as handle:
    handle.write(code)
```

解码:`Simulator.statevector` 的下标里 qubit q 是第 q 位(q0 最低位);`Simulator.run` 与
`run_sampling` 的 counts 键第 q 个字符是 qubit q(q0 在左)。最大割常有并列解(含互补翻转),
对高概率候选逐个按原边表重算割值,用穷举或已知界核对;`<C>` 不等于取得的割值。

先检查本地 Python 包和资源限制。使用独立的工作区脚本计算并核对结果，说明版本和数据来源。
