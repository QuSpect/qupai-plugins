# 本地环境中的二值优化模型(quspect 0.6.4 SDK)

用 `quspect.optimization` 在本地环境建带名字、带约束的 QUBO/Ising 模型,本地退火、解码、查可行性,并用穷举做
精确基线。模型能直接写成矩阵时,用 `references/local-tools.md` 里的 `solve_qubo` / `solve_ising` 就够。场景建模与罚项
经验见 `skill({"name":"ising-optimization"})`。

## 什么时候用建模层

- **线上工具**:至多 64 个变量的稠密矩阵或 h/J,只在本机不能运行 QuSpect 时用。
- **建模层**:约束多、要按名字管理变量与约束;自定义罚项并核对 `编码目标 = 业务目标 ± 罚项`;
  穷举基线(n ≤ 20);比较罚系数、求解器或参数;超过 64 个变量的本地退火;把模型导成工具输入。

## 分层与能量约定

```text
QuadraticProgram --compile_quadratic_program--> CompilationResult(.bqm, .objective, .constraints)
BinaryQuadraticModel(BINARY) --bqm_to_ising--> IsingProblem --compile_hardware_ising--> HardwareIsingProgram
HardwareIsingProgram --NativeIsingSolver(...).solve--> NativeIsingResult(逻辑自旋样本)
HardwareIsingProgram --encode_ising_matrix_csv--> CSV 文本(只有矩阵)
```

| 层 | 能量 | 要点 |
| --- | --- | --- |
| `BinaryQuadraticModel`、`IsingProblem` | `offset + linear·v + 0.5·vᵀ·quadratic·v` | quadratic 对称、零对角;一对 (i, j) 的系数 J 同时写在 [i, j] 和 [j, i],只计一次 |
| QUBO 矩阵 | `xᵀ·Q·x + offset` | `qubo_matrix_from_bqm` 导出上三角,**offset 不在矩阵里**;`bqm_from_qubo_matrix` 接受上三角/对称/混合 |
| `HardwareIsingProgram` | `E_hw = -tᵀ·M·t` | 线性项耦合到辅助 gauge 自旋;`objective = objective_scale·E_hw + objective_offset` |

- 自旋与比特:`s = 2x - 1`;`binary_samples_to_spins` / `spin_samples_to_binary` 返回只读 int8 数组。
- 每层都保留 `sense`(MINIMIZE/MAXIMIZE)与 offset;`qubo_matrix_from_bqm` **不看 sense**。
- `compile_hardware_ising` 对 MAXIMIZE 自动取负(硬件只最小化),`objective_scale` 记下符号与缩放。

## 建模 API

- `QuadraticProgram(name=None)`;`binary_var(name)`(= `binary_variable`);`binary_array(name, shape)`
  返回只读 numpy object 数组,名字 `x[0,1]` 行主序。变量顺序 = 声明顺序,未声明而出现在表达式里的
  变量按首次出现追加(已核对)。
- `BinaryVariable` 与数做 `+ - * **2` 得 `QuadraticExpression`;`x*x = x`;出现三次项报错;`sum(x)` 可用。
- `minimize(expr)` / `maximize(expr)` 设目标,后设的覆盖先设的。
- `add_linear_equality(residual, name=..., penalty=...)`:编译成 `penalty·residual²`,residual 次数 ≤ 1
  (`Σx = K` 写成 `sum(x) - K`)。
- `add_nonnegative_quadratic_zero(expr, name=..., penalty=...)`:直接加 `penalty·expr`;调用即声明 expr
  在所有 0/1 赋值上 ≥ 0(如冲突 `x[i]*x[j] = 0`)。两者分别返回 `LinearEqualityConstraint`(`.residual`)
  和 `NonnegativeQuadraticZeroConstraint`,都有 `.name`、`.expression`(要等于 0 的式子)、`.penalty`。
- 没有不等式、整数或自动松弛变量:不等式自己加松弛比特,再写成线性等式(见下节)。
- 已有系数时跳过建模层:`BinaryQuadraticModel(variables, linear, quadratic, offset, variable_type, sense)`、
  `IsingProblem(variables, linear, quadratic, offset, sense)`、`bqm_from_qubo_matrix(Q, variables=...)`;
  quadratic 要对称、零对角,J_ij 两个位置都写。
- 罚项是软的,MAXIMIZE 时编译减去罚项。罚系数怎么定见 ising-optimization skill 的「约束怎么编码」;
  这里多一步:穷举核对含罚项最优就是可行最优。
- `compile_quadratic_program(program)`(别名 `compile_program`,结果类型 `CompilationResult`,别名
  `CompiledQuadraticProgram`):`.bqm`(= `.model`)、`.variables`、`.decode(bits) -> {名字: 比特}`、
  `.evaluate_objective(bits 或 dict)`(**不含罚项**)、`.is_feasible(bits, tolerance=1e-9)`。

```python
import numpy as np
from quspect.optimization import (BinaryVariable, QuadraticProgram, binary_samples_to_spins, bqm_from_qubo_matrix,
                                  bqm_to_ising, compile_hardware_ising, compile_quadratic_program,
                                  encode_ising_matrix_csv, ising_to_binary, qubo_matrix_from_bqm)

p = QuadraticProgram("demo")
y = p.binary_var("y")
x = p.binary_array("x", (2, 2))  # x[0,0] x[0,1] x[1,0] x[1,1]
z = BinaryVariable("z")  # 未声明:首次出现在表达式里时追加到末尾
p.maximize(3 * x[0, 0] + 2 * x[1, 1] - x[0, 1] * x[1, 0] + y + z)
p.add_linear_equality(x[0, 0] + x[0, 1] + x[1, 0] + x[1, 1] - 2, name="two", penalty=5)
p.add_nonnegative_quadratic_zero(x[0, 0] * z, name="conflict", penalty=4)
c = compile_quadratic_program(p)
print(c.variables, c.bqm.sense.value, c.bqm.offset)

bits = np.array([1, 1, 0, 0, 1, 0])  # 按 c.variables
s = binary_samples_to_spins(bits)
Q = qubo_matrix_from_bqm(c.bqm)
ising = bqm_to_ising(c.bqm)
hw = compile_hardware_ising(ising)  # 末尾多一个 gauge 自旋,取 +1
values = [c.bqm.evaluate(bits), float(bits @ Q @ bits) + c.bqm.offset, ising.evaluate(s),
          hw.objective_value(np.append(s, 1)), ising_to_binary(ising).evaluate(bits),
          bqm_from_qubo_matrix(Q, variables=c.variables, offset=c.bqm.offset, sense=c.bqm.sense).evaluate(bits)]
print(values)  # 六个表示给出同一个含罚项目标
print(c.decode(bits), c.evaluate_objective(bits), c.is_feasible(bits))
ones = np.ones(6)
print(c.evaluate_objective(ones), c.bqm.evaluate(ones), c.is_feasible(ones))  # 业务值、含罚项值、不可行
print(hw.variable_order[-1], hw.objective_scale, encode_ising_matrix_csv(hw).count("\n"), "CSV rows")
```

## 本地退火:NativeIsingSolver

- `NativeIsingSolver(seed=0, num_reads=1, sweeps=1000, beta_start=None, beta_end=None).solve(hw)`,
  输入是 `HardwareIsingProgram`,不限 64 个变量。
- **温度默认随系数缩放**(0.6.3 起):不给 `beta_start` / `beta_end` 时,β 从 `0.1 / 最大绝对系数` 到
  `5 / 最大绝对系数`(`quspect.optimization.default_beta_range(matrix)`),所以原尺度和按
  `matrix_scale = 1 / 最大绝对系数` 缩放后退火一样:下例两行都是 64 次读数里 50 次取到最优。0.6.2 的 β
  固定从 0.1 到 5,系数为几十的模型在原尺度下一开始就冻住(同一例只有 1 次)。工具用自己的温度表
  (终点按中位系数定),和这个默认值不同。需要别的温度时直接给 `beta_start` / `beta_end`。
- 同一 `seed` 给出同一组读数;每次读数的随机流由种子和读数序号一起决定,相邻种子不共享读数
  (0.6.2 里种子 s 的第 k 次读数就是种子 s+k 的第 0 次)。同一 `seed` 的结果和 0.6.2 不同。
- `NativeIsingResult`:`logical_samples`(num_reads × n 的自旋,已按 gauge 归一并去掉辅助自旋;
  每次读数一行,含重复,按硬件能量升序)、`energies`(硬件能量)、`objective_values`(含罚项的逻辑
  目标,原 sense)、`best_sample`、`best_objective_value`、`logical_variables`。
- 解码:`spin_samples_to_binary(result.logical_samples)`,逐行 `is_feasible`,在可行行里按
  `evaluate_objective` 与 sense 取最好的;第一行(能量最低)可能不可行。

## 精确基线

- 全部赋值:`((np.arange(2**n)[:, None] >> np.arange(n)) & 1)`,再 `bqm.evaluate_many(...)` 向量化求值。
  本机实测 20 变量约 0.6 s、峰值约 300 MB;每多一个变量翻倍,更大时分块,24 以上不要穷举。
- 可行性与业务目标也向量化:把约束表达式(`compiled.constraints[i].expression`)和
  `compiled.objective.expression` 各编成同变量顺序的无约束 BQM 再 `evaluate_many`(见下例 `as_bqm`)。
  `is_feasible` 逐个调用是 Python 循环,只用于抽查。
- 只枚举可行集合能证明业务最优;要证明罚项够大,还要核对含罚项的全局最优是可行的。

## 不等式:松弛比特

`Σ cost·x ≤ B` 改写成 `Σ cost·x + s - B = 0`,s 是覆盖 `[0, B - min(Σ cost·x)]` 的非负整数,用比特
`s0 + 2·s1 + 4·s2 + …` 编码;范围不是 2^k − 1 时把最后一个系数截短(0..5 用 1, 2, 2)。松弛比特也进穷举
和退火,解码时只报业务变量。

```python
import numpy as np
from quspect.optimization import QuadraticProgram, compile_quadratic_program

value, cost, budget = [6, 5, 4, 3], [4, 3, 2, 2], 7  # 最大化价值,Σ cost·x ≤ 7
program = QuadraticProgram("knapsack")
x = program.binary_array("x", 4)
s = program.binary_array("s", 3)  # 松弛 s0 + 2 s1 + 4 s2 ∈ [0, 7]
program.maximize(sum(v * xi for v, xi in zip(value, x)))
budget_constraint = program.add_linear_equality(
    sum(c * xi for c, xi in zip(cost, x)) + s[0] + 2 * s[1] + 4 * s[2] - budget, name="budget", penalty=sum(value) + 1)
compiled = compile_quadratic_program(program)
every = (np.arange(2**7)[:, None] >> np.arange(7)) & 1
best = every[np.argmax(compiled.bqm.evaluate_many(every))]
chosen = [name for name, bit in compiled.decode(best).items() if bit and name.startswith("x")]
print(type(budget_constraint).__name__, chosen, compiled.is_feasible(best), compiled.evaluate_objective(best))
print("exact:", max(np.dot(value, b) for b in every[:, :4] if np.dot(cost, b) <= budget))  # 独立核对
```

## 例:带基数与冲突约束的加权 Max-Cut

14 个节点分两侧,侧 1 恰好 7 个,节点 0 与 1 不能同在侧 1;最大化割边权重和。罚系数取单个变量翻转的
最大目标变化 + 1:对基数约束这是已证明的充分界(一次翻转把残差向 K 移一步,罚项至少减 P,目标至多变
一个加权度);冲突约束的修复要两次翻转,这里靠穷举核对。

```python
import json
import numpy as np
from quspect.optimization import (NativeIsingSolver, QuadraticProgram, bqm_to_ising, compile_hardware_ising,
                                  compile_quadratic_program, qubo_matrix_from_bqm, spin_samples_to_binary)

rng = np.random.default_rng(4)
n, K = 14, 7
edges = [(i, j, int(rng.integers(1, 10))) for i in range(n) for j in range(i + 1, n) if rng.random() < 0.35]
program = QuadraticProgram("balanced_cut")
x = program.binary_array("x", n)
program.maximize(sum(w * (x[i] + x[j] - 2 * x[i] * x[j]) for i, j, w in edges))
penalty = max(sum(w for i, j, w in edges if k in (i, j)) for k in range(n)) + 1
program.add_linear_equality(sum(x) - K, name="size", penalty=penalty)
program.add_nonnegative_quadratic_zero(x[0] * x[1], name="apart", penalty=penalty)
compiled = compile_quadratic_program(program)

def as_bqm(expression):  # 同变量顺序的无约束 BQM,用于向量化求值
    q = QuadraticProgram()
    for name in compiled.variables:
        q.binary_var(name)
    q.minimize(expression)
    return compile_quadratic_program(q).bqm

every = ((np.arange(2**n)[:, None] >> np.arange(n)) & 1).astype(np.int8)
business = as_bqm(compiled.objective.expression).evaluate_many(every)
feasible = np.all([np.abs(as_bqm(c.expression).evaluate_many(every)) <= 1e-9 for c in compiled.constraints], axis=0)
penalized = compiled.bqm.evaluate_many(every)  # MAXIMIZE:越大越好
exact = business[feasible].max()
print(f"{len(edges)} edges, penalty {penalty}, feasible {feasible.sum()}/{2**n}, exact optimum {exact}")
print("penalized optimum feasible:", bool(feasible[penalized.argmax()]), penalized.max() == exact)

ising = bqm_to_ising(compiled.bqm)
scale = 1 / max(np.abs(ising.linear).max(), np.abs(ising.quadratic).max())
for label, factor in (("raw", 1.0), ("scaled", scale)):
    result = NativeIsingSolver(seed=7, num_reads=64, sweeps=1000).solve(compile_hardware_ising(ising, matrix_scale=factor))
    reads = spin_samples_to_binary(result.logical_samples)
    ok = np.array([compiled.is_feasible(r) for r in reads])
    value = np.array([compiled.evaluate_objective(r) for r in reads])
    print(f"{label}: feasible {ok.sum()}/64, optimal {np.sum(ok & (value == exact))}/64, "
          f"best_objective_value {result.best_objective_value}")
pick = reads[np.argmax(np.where(ok, value, -np.inf))]
print("side 1:", [k for k in range(n) if pick[k]], "cut", compiled.evaluate_objective(pick))

Q = qubo_matrix_from_bqm(compiled.bqm)
sign = -1.0  # MAXIMIZE:工具只最小化,矩阵取负
with open("balanced_cut_qubo.json", "w") as handle:
    json.dump({"matrix": (sign * Q).tolist()}, handle)
with open("balanced_cut_meta.json", "w") as handle:  # 解码用的变量名、offset、符号另存
    json.dump({"variables": list(compiled.variables), "offset": compiled.bqm.offset, "sign": sign}, handle)
print("model value = sign * tool objective + offset:",
      sign * float(pick @ (sign * Q) @ pick) + compiled.bqm.offset == compiled.bqm.evaluate(pick))
```

先检查本地 Python 包和资源限制。使用独立的工作区脚本计算并核对结果，说明版本和数据来源。
