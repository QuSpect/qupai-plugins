---
name: variational
description: VQE, QAOA, parameterized circuits, Pauli Hamiltonians, molecular energies and gradient checks.
---

**默认在本机运行，是否登录 QuPai 都一样。** 按 `sandbox-sdk` 写一个 QuSpect 脚本，运行后用 `show_result` 展示线路图和计数，
再简要解读。本机能算的不送到 QuPai，也不为此要求登录。`vqe_optimize` 的本机写法是 sandbox-sdk 的 `references/local-tools.md` 里的 `vqe`。
下文的线上工具（用短名）只在本机不能运行 QuSpect，或用户要求用 QuPai 时使用；输入格式两边相同。看真实芯片的噪声或上真机，
读 quspect-api 和 real-chips。不要在对话中索取或读取密钥、密码或授权码。
引用文件的相对路径从本技能所在的目录起算。

# 变分量子算法(VQE / QAOA)

计算分子能量先读 `references/chemistry.md` 并检查依赖。

线上工具最多 23 个量子比特，每次调用 35 秒：

- `vqe_optimize(ansatz_code, hamiltonian, initial_params?, maxiter=200)`
  → 返回 `min_energy`(最低能量)、`optimal_parameters`、`parameter_order`(参数顺序,与列表形
  `initial_params` 对齐)、`iterations`、`converged`、`gradient_norm`、`history`(每轮能量,收敛曲线)、
  `warning`(起点是驻点时非空,见下)。`initial_params` 给 dict 时,漏掉的名字从 0 起,未知名字被拒。
- `expectation_gradient(ansatz_code, hamiltonian, parameters)`
  → 在某参数点返回期望值 `value` + 每个参数的 `gradient` + `parameter_order`(自定义循环/诊断用)。
  `parameters` 必须覆盖每个参数:未知名字、缺失名字或不传都被拒。

**不传 `initial_params` 起点全零。** QAOA 与"对角哈密顿量 + 乘积态 ansatz"在全零起点梯度恰为 0,
优化器 0 步就"收敛"(`converged=true, iterations=0`,`min_energy` 只是起点能量),这类问题**必传
小随机起点**(±0.1 量级)。返回里 `warning` 非空就是这种情况,按提示换起点重跑。

## ansatz(参数化线路,你写)

- 用 `Parameter("名字")` 定义角度;可含仿射表达式 `2*theta + 0.1`(**不能**是两个参数相乘)。
- **绝不能含测量**(measure/measure_all)—— 变分目标要可微,测量交给工具内部。
- 可微门:固定门(h/x/y/z/s/sdg/t/tdg/cx/cz/swap/ccx)+ 带参门 rx/ry/rz/p/u1/u2/u3/cp/crx/cry/crz/cu3/rzz/rxx/ryy
  (含仿射参数)都能精确求梯度。某个门 SDK 编译不了时工具直接转出 SDK 报错
  (`无法为该 ansatz 构建可微目标 ...`),照报错换门即可。

```python
from quspect import QuantumCircuit, Parameter

t0 = Parameter("t0")
t1 = Parameter("t1")
qc = QuantumCircuit(name="ansatz")
qc.ry(t0, 0)
qc.ry(t1, 1)
qc.cx(0, 1)  # 硬件高效 ansatz 的一层:单比特旋转 + 纠缠
```

调用时传小随机起点(这个 ansatz 配下面的对角哈密顿量,全零起点是驻点,会停在 −0.3 而非 −1.7):

```
vqe_optimize(ansatz_code=..., hamiltonian=..., initial_params={"t0": 0.1, "t1": -0.2})
```

## 哈密顿量(Pauli 串列表,你写)

格式 `[{"pauli": "...", "qubits": [...], "coeff": 实数}, ...]`,pauli 与 qubits 等长逐位对应,
空串 `""` + 空 qubits = identity 项。`fermion_to_qubit` 返回的是一个 dict
(`{"paulis": [...], "num_terms", "num_qubits", "num_modes", "mapping"}`),**取它的 `["paulis"]` 字段**就是这个格式:
先 fermion_to_qubit 把费米子哈密顿量转成 Pauli 串,再把 `result["paulis"]` 喂给 vqe_optimize
(整 dict 喂入会报 `hamiltonian 必须是非空的 Pauli 串列表`)。

喂之前看有没有 `coeff_imag`:厄米算符没有。手写跳跃项漏了厄米共轭(如 a†0 a1 漏了 a†1 a0)时,
`fermion_to_qubit` 照常返回带非零 `coeff_imag` 的项,`vqe_optimize` 和 `expectation_gradient`
都会拒绝,补上共轭项重转。要算非厄米算符 A,分别对 (A+A†)/2 和 (A-A†)/(2i) 求期望。
Bravyi-Kitaev 下,哈密顿量和观测量要传同一个 `num_modes`,否则会得到一个看着合理的错数。

```json
[
  {"pauli": "",   "qubits": [],     "coeff": -1.0},
  {"pauli": "Z",  "qubits": [0],    "coeff": 0.5},
  {"pauli": "ZZ", "qubits": [0, 1], "coeff": 0.2}
]
```

## 典型用法

**求基态能量(VQE)**:写 ansatz + 哈密顿量 → `vqe_optimize` → 报告 `min_energy` 与最优参数。
若 `converged` 为 false 或 `gradient_norm` 偏大,换更有表达力的 ansatz(加层/加纠缠)或调 `initial_params` 重试。

**QAOA / Max-Cut**:见 references/qaoa.md —— 用 QAOA ansatz + Max-Cut 代价哈密顿量,`vqe_optimize`
最小化 `-C` 的期望值后,绑定参数采样得到候选分割,再用原始图核算割值与可行性。
期望值优化不等于已经取得一个最优比特串。

检查 `converged` 和终点梯度。小规模时用精确对角化交叉验证。局部收敛不能保证得到基态。
要看最优态的测量分布，先绑定最优参数并加测量，再采样。
