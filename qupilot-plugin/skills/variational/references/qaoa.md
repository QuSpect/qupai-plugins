# QAOA Max-Cut(用 vqe_optimize)

在无权图上找最大割:最大化 `C = Σ_(u,v) (I − Z_u Z_v)/2`。用 QAOA ansatz + 代价哈密顿量,
`vqe_optimize` 最小化 `-C`(等价于最大化 C)。

## 1. 代价哈密顿量(Pauli 串)

`C = Σ (I − Z_u Z_v)/2` = `|edges|/2 · I − 0.5 Σ Z_u Z_v`。要**最大化 C**,给 vqe_optimize
喂 `-C`(最小化 -C = 最大化 C):

对每条边 (u,v):`-C` 有一项 `+0.5 · Z_u Z_v`,外加常数项 `-|edges|/2`。
三角形图 edges=[(0,1),(1,2),(0,2)],-C 的哈密顿量:
```json
[
  {"pauli": "",   "qubits": [],     "coeff": -1.5},
  {"pauli": "ZZ", "qubits": [0, 1], "coeff": 0.5},
  {"pauli": "ZZ", "qubits": [1, 2], "coeff": 0.5},
  {"pauli": "ZZ", "qubits": [0, 2], "coeff": 0.5}
]
```
(最小化这个 = 最大化割数。`min_energy` ≥ -最大割数,只有末态全部落在最优割上才取等。)

## 2. QAOA ansatz(depth p,你写)

```python
from quspect import QuantumCircuit, Parameter

n = 3
edges = [(0, 1), (1, 2), (0, 2)]
depth = 1
qc = QuantumCircuit(name="qaoa")

# 均匀叠加
for q in range(n):
    qc.h(q)

# p 层:代价演化 exp(-i gamma C) 用 cx+rz+cx;混合演化 exp(-i beta X) 用 rx
for layer in range(depth):
    gamma = Parameter(f"gamma_{layer}")
    beta = Parameter(f"beta_{layer}")
    for u, v in edges:
        qc.cx(u, v)
        qc.rz(-gamma, v)  # 忽略全局相位
        qc.cx(u, v)
    for q in range(n):
        qc.rx(2 * beta, q)
# 注意:ansatz 不加测量(vqe 内部处理)
```

## 3. 优化 + 读解

`vqe_optimize(ansatz_code, hamiltonian, initial_params={"gamma_0": 0.1, "beta_0": 0.15}, maxiter=200)`
→ `optimal_parameters` = 最优 gamma/beta,`min_energy` = 该 ansatz 下 -C 的最低期望值,不是 -(最大割数):
三角形 p=1 恰好是 −2.0,但 C4 p=1 是 −3.0(最大割 4)、C5 p=1 是 −3.75(最大割 4),C4 p=2 才到 −4.0。

**`initial_params` 必传**:不传起点全零,QAOA 在 gamma=beta=0 处梯度恰为 0,优化器 0 步就
"收敛"(`converged=true, iterations=0`),`min_energy` 停在均匀叠加态的 −|edges|/2(三角形是 −1.5,
真值 −2)。每层各给一个 ±0.1 量级的小随机数。返回 `warning` 非空即是这种情况。

**读出最优分割**:把最优参数绑进 ansatz、加 `measure_all()`、`run_sampling` 采样。高频比特串
**都是候选**(最大割通常有多个最优解,互补翻转也算),不要只取最高频的一个:对每个候选按原始边表
重算割值核对,取割值最大的报告。位序 **q0 在左**(比特串第 0 位是顶点 0),每个比特 0/1 表示顶点属于
哪一侧。解码与验证的做法见 `skill({"name":"max-cut"})` 的"解码与验证"一节。最大割以这里重算的割值为准,
不要从 `min_energy` 换算。

## 提示

- depth 越大,期望值越接近 -最大割,但参数更多、更难优化。小图 p=1~2 通常已能采到最优割,
  这时 `min_energy` 仍可能高于 -最大割(C4 p=1 平均割值 3,约一半样本是割值 4)。
- 收敛不好就加大 maxiter、换一组小随机 initial_params,或加层。
