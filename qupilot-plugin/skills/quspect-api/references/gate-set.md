# 门集详表与分解配方

工具白名单里的全部门,含签名、作用、以及「库里没有的门怎么用现有门搭」。

## 单比特门

| 方法 | 签名 | 作用 |
|---|---|---|
| id | `id(q)` | 恒等 |
| h | `h(q)` | Hadamard,做叠加 |
| x/y/z | `x(q)` | Pauli 门 |
| s/sdg | `s(q)` | S = diag(1,i);sdg = S† |
| sx/sxdg | `sx(q)` | √X(sx·sx = X);sxdg = √X† |
| t/tdg | `t(q)` | T = diag(1,e^{iπ/4});tdg = T† |
| rx/ry/rz | `rx(theta, q)` | 绕 X/Y/Z 轴旋转 theta |
| p | `p(theta, q)` | 相位门 diag(1, e^{i·theta}) |
| u1 | `u1(lam, q)` | = p(lam, q) |
| u2 | `u2(phi, lam, q)` | u3(π/2, phi, lam) |
| u3 | `u3(theta, phi, lam, q)` | 通用单比特门 |

## 双/三比特门

| 方法 | 签名 | 作用 |
|---|---|---|
| cx | `cx(control, target)` | CNOT |
| cz | `cz(control, target)` | 受控 Z |
| swap | `swap(a, b)` | 交换 |
| cp | `cp(theta, control, target)` | 受控相位 diag(1,1,1,e^{i·theta}) |
| crx/cry/crz | `crx(theta, c, t)` | 受控旋转 |
| cu3 | `cu3(theta, phi, lam, c, t)` | 受控通用单比特门 |
| ccx | `ccx(c1, c2, target)` | Toffoli(双控 X) |
| rzz/rxx/ryy | `rzz(theta, q1, q2)` | 双比特 Pauli 旋转 exp(−i·theta·ZZ/2)(XX、YY 同理)。按展开计数:rzz 3 个操作,rxx、ryy 各 7 个;图和导出显示展开后的门 |

## 测量 / 结构

| 方法 | 签名 | 作用 |
|---|---|---|
| measure | `measure(qubits, clbits)` | 两个参数都是**序列**(如 `measure([0, 1], [0, 1])`),按位对应写入经典位 |
| measure_all | `measure_all()` | 测全部活跃比特,经典位按比特下标 |
| barrier | `barrier(*qubits)` | 可变参数,`barrier(0, 1, 2)`;不传比特则作用于全部活跃比特。只挡优化,不改语义 |

## 噪声信道(只有 run_noisy_sampling 接受;理想采样遇到会拒绝)

| 方法 | 签名 | 作用 |
|---|---|---|
| bit_flip | `bit_flip(p, qubit)` | 以概率 p 施加 X |
| phase_flip | `phase_flip(p, qubit)` | 以概率 p 施加 Z |
| bit_phase_flip | `bit_phase_flip(p, qubit)` | 以概率 p 施加 Y |
| depolarize | `depolarize(p, qubit)` | 单比特去极化 E(ρ) = (1−p)ρ + p·I/2 |
| pauli_error | `pauli_error(px, py, pz, qubit)` | 三个 Pauli 分量各自的概率 |
| amplitude_damp | `amplitude_damp(gamma, qubit)` | 振幅阻尼(T1),gamma ∈ [0,1] |
| phase_damp | `phase_damp(gamma, qubit)` | 相位阻尼(T2),gamma ∈ [0,1] |
| generalized_amplitude_damp | `generalized_amplitude_damp(gamma, p_thermal, qubit)` | 有限温振幅阻尼,p_thermal ∈ [0,0.5] |

信道参数在前、比特下标在后,与旋转门 `rx(theta, q)` 同序;概率/强度都在 [0,1]。

## 库里没有的门 → 用现有门搭

**1. `cu`(受控 U)不存在 → 用 `cu3`**
```python
qc.cu3(theta, phi, lam, control, target)  # 而不是 qc.cu(...)
```

**2. 双控相位(CCPhase,对 3 比特的 |111> 打相位 φ)→ cp + cx 链分解**
无辅助比特,5 个门直接作用在 3 个数据比特上。完整代码只维护一份,在
`../circuit-recipes/references/grover.md`(先 `skill({"name":"circuit-recipes"})`) 的 Grover-Long 配方里,别在这里另抄。

**3. 多控 X / 多控相位(k ≥ 3 个控制)→ ccx 阶梯 + 辅助比特**
**辅助比特约定从 n 起**(n 个数据比特占 0..n−1,辅助用 n, n+1, …);阶梯要 k−1 个辅助。
3 控 X 用 3 个 ccx + 1 辅助:
```python
n = 4  # 数据比特 0..3,控制 c0,c1,c2,目标 3
aux = n  # 辅助比特从 n 起
qc.ccx(0, 1, aux)
qc.ccx(2, aux, 3)
qc.ccx(0, 1, aux)  # 还原 aux,采样时辅助位恒为 0
```
多控相位同理:阶梯把所有控制位的 AND 累到最后一个辅助比特,对它与目标做
`cp(phi, aux_last, target)`,再逆序 ccx 还原。

**4. 多控 Z / CCZ → H 夹 ccx**
```python
qc.h(target)
qc.ccx(c1, c2, target)
qc.h(target)  # CCZ on (c1,c2,target)
```

**5. 受控相位翻转 oracle(标记某基态)→ X 凑全 1 + 多控相位 + X 还原**
标记 |101>:target 里第 1 位是 0,先 x(1) 凑成 |111>,做多控相位,再 x(1) 还原。

## 关键行为

- 比特数从最大下标推断,允许跳号:`qc.h(3)` → 4 比特线路。
- `measure_all()` 只测当前活跃比特,顺序按比特下标(counts 串是 q0q1q2… 顺序)。
- **比特序**:counts 键最左是 q0;`get_statevector`、`get_density_matrix` 的下标 i 里 q0 是最低位,
  两者相反。3 比特上 `x(0)` 的 counts 键是 `'100'`,振幅下标是 1。把键读成整数要先反转:
  `y = int(key[::-1], 2)`;下标 i 对应的键是 `format(i, f"0{n}b")[::-1]`。本地环境中 Qiskit 的
  counts 键最右是 q0,与 QuSpect 的键也相反。
- 参数化门用 `Parameter`,采样前经工具 `parameters=` 绑定。
- 角度用 `math` 算:`math.pi`、`math.asin`、`math.sqrt` 等都可用。
