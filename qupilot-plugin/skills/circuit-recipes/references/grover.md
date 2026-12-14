# Grover 与 Grover-Long 搜索(完整配方)

## 背景

- **标准 Grover**:N=2^n 个基态里搜 M 个目标。迭代 J≈(π/4)√(N/M) 次,每次
  「oracle 相位翻转目标态 + 关于均值的反射(扩散算子)」。问题:J 一般不是整数,
  强行取整会**过旋转**,成功率 <1 且随迭代振荡。N=4/M=1 恰好 J=1、成功率 100%;
  N=8/M=1 就不整,标准 Grover 做不到确定性。
- **Grover-Long**:把 oracle 和扩散里的**固定相位 π 换成可调相位 φ**,并配对匹配,
  使 J 次迭代后成功率**恰为 1**(确定性)。适合「N=8 搜一个态要 100% 命中」。

## Grover-Long 相位公式

```
N = 2^n,  M = 目标个数,  beta = arcsin( sqrt(M/N) )
J = 迭代次数,必须满足 J >= ceil((pi/2 - beta) / (2*beta))(这是下界,不是"附近")
phi = 2 * arcsin( sin( pi / (4*J + 2) ) / sin(beta) )
```
J 取得比下界小,`sin(pi/(4J+2)) / sin(beta)` 会大于 1,`math.asin` 直接抛
`ValueError: math domain error`(N=8、M=1 时 J=1 的参数是 1.414;下界 J=2 才是 0.874)。
取下界即可,更大的 J 同样 100% 但白费门数。若 (pi/2 - beta)/(2*beta) 恰是整数
(N=4/M=1、N=8/M=2),那就是标准 Grover 的整数旋转情形,此时 phi = pi。
代码里:
```python
import math

beta = math.asin(math.sqrt(M / N))
phi = 2 * math.asin(math.sin(math.pi / (4 * J + 2)) / math.sin(beta))
```

## 三比特 Grover-Long 搜 |101⟩(已验证 100% 命中,直接可用)

关键技巧:
- **oracle 标记**:target=101 里只有 q1 是 0 → 前后各一个 `qc.x(1)` 把它凑成全 1,
  中间对 |111⟩ 打相位 φ。**目标态里为 0 的比特直接硬编码 `x`,不用辅助比特**。
- **三比特受控相位(对 |111⟩ 打 φ)= 双控相位 = cp + cx 链分解**(无 ancilla)。
- **扩散算子**用同一个匹配相位 φ(不是标准 Grover 的 π),这是 Grover-Long 的精髓。

```python
from quspect import QuantumCircuit
import math

n = 3
N = 2**n
M = 1
beta = math.asin(math.sqrt(M / N))
iterations = 2
phi = 2 * math.asin(math.sin(math.pi / (4 * iterations + 2)) / math.sin(beta))

qc = QuantumCircuit(name="grover_long_101")

# 均匀叠加
for q in range(n):
    qc.h(q)

for _ in range(iterations):
    # ── Oracle:标记 |101>(q1 是 0,凑全 1;双控相位 φ;还原)──
    qc.x(1)
    qc.cp(phi / 2, 0, 2)
    qc.cx(0, 1)
    qc.cp(-phi / 2, 1, 2)
    qc.cx(0, 1)
    qc.cp(phi / 2, 1, 2)
    qc.x(1)

    # ── 扩散算子(about-mean),用同一匹配相位 φ ──
    for q in range(n):
        qc.h(q)
        qc.x(q)
    qc.cp(phi / 2, 0, 2)
    qc.cx(0, 1)
    qc.cp(-phi / 2, 1, 2)
    qc.cx(0, 1)
    qc.cp(phi / 2, 1, 2)
    for q in range(n):
        qc.x(q)
        qc.h(q)

qc.measure_all()
```

run_sampling(seed 任意)→ counts 应 100% 落在 `101`(counts 串是 q0q1q2 顺序,
q0=1,q1=0,q2=1)。

## 换目标态怎么改

target 是别的态(如 |011⟩)→ 只改 oracle 里的硬编码 `x`:把 target 里**为 0 的比特**
都在 oracle 前后各 `qc.x(该比特)`。其余(相位公式、cp+cx 分解、扩散)不变。

## 换比特数(更多比特 / 2 比特)

**n ≥ 4 时多控相位不能再用上面的 k=2 分解**:对 (q0…q_{n-1}) 全 1 打相位要 n−1 个控制,
用 ccx 阶梯把控制位的 AND 累到辅助比特、对最后一个辅助比特与目标做 `cp(phi, aux, target)`、
再逆序 ccx 还原;阶梯写法见 `../quspect-api/references/gate-set.md`(先 `skill({"name":"quspect-api"})`)。
**约定辅助比特从 n 起**(n 个数据比特占 0..n−1,辅助用 n, n+1, …),这样
`measure_all()` 后 counts 串的前 n 位仍是数据比特,辅助位恒为 0。

**规模**(`inspect_circuit` 的 `num_instructions` 看操作数):Grover-Long 每次迭代要 oracle +
扩散两个多控相位,操作数随 J 与阶梯长度增长。按上面的阶梯写法实测,1024 shots:

| n | J | 比特(含辅助) | 操作数 | 走哪条路 |
| --- | --- | --- | --- | --- |
| 5 | 4 | 8 | 约 150 | `render_circuit_svg` 能画,`run_sampling` 验证 |
| 6 | 6 | 10 | 约 270 | 超过绘图的 256 操作,跳过展示,直接 `run_sampling` |
| 11 | 36 | 20 | 约 3000 | `run_sampling` 的比特上限,约 2 秒,100% 命中 |

**n ≥ 12 超过 20 比特,改用本地环境的 qiskit-aer**(完整 Qiskit,不是受限子集)。下面标记 |1…1⟩,
其他目标在 oracle 前后给为 0 的比特加 `x`。实测 n=12、n=16 都是 1024 shots 全部命中,n=16 约
2 秒。Qiskit 的 counts 键最右是 q0,与 QuSpect 相反。

```python
import math
from qiskit import QuantumCircuit, transpile
from qiskit.circuit.library import PhaseGate
from qiskit_aer import AerSimulator

n = 12
beta = math.asin(math.sqrt(1 / 2**n))
J = math.ceil((math.pi / 2 - beta) / (2 * beta))
phi = 2 * math.asin(math.sin(math.pi / (4 * J + 2)) / math.sin(beta))
mcp = PhaseGate(phi).control(n - 1)

qc = QuantumCircuit(n)
qc.h(range(n))
for _ in range(J):
    qc.append(mcp, range(n))  # oracle
    qc.h(range(n)); qc.x(range(n))
    qc.append(mcp, range(n))  # 扩散,同一匹配相位 φ
    qc.x(range(n)); qc.h(range(n))
qc.measure_all()

sim = AerSimulator()
counts = sim.run(transpile(qc, sim), shots=1024, seed_simulator=1).result().get_counts()
```

2 比特搜 |11⟩ 更简单(标准 Grover 一次迭代即 100%,不用调相位):

```python
from quspect import QuantumCircuit

qc = QuantumCircuit(name="grover_2q")
qc.h(0).h(1)
qc.cz(0, 1)  # oracle:对 |11> 相位翻转(CZ)
qc.h(0).h(1)  # 扩散
qc.x(0).x(1)
qc.cz(0, 1)
qc.x(0).x(1)
qc.h(0).h(1)
qc.measure_all()  # 采样 100% |11>
```

## 常见错误

- 用了不存在的 `cu` 门 → 三比特的双控相位要用上面的 `cp+cx` 分解;更多控制位走 ccx 阶梯。
- J 取得比 ceil((π/2−β)/(2β)) 小 → `math.asin` 越界报 domain error,不是线路写错。
- 报 `circuit exceeds the 256-operation limit` → 这条只来自绘图、导出、优化和编译工具,跳过它们直接 `run_sampling`;采样报 20 比特上限 → 用上面的 qiskit-aer。
- oracle 用 `if bit==0` 判位是可以的(控制流已放开),但对固定 target 直接硬编码 `x` 更清晰不易错。
- 扩散用了 π 而不是匹配的 φ → Grover-Long 会退化,成功率 <1。
- 迭代次数与 φ 不匹配 → 过/欠旋转。J 和 φ 必须用同一套公式算。
