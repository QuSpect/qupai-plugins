---
name: quspect-api
description: Read before writing or checking QuSpect circuits, gates, measurements or simulator code.
---

只加载本次任务需要的 QuSpect 工具。若工具已在当前清单中，可直接使用。用户同时要画图和采样时，先调用
`mcp__quspect__load_tools({"tools":["render_circuit_svg","run_sampling"]})`，
再调用 `mcp__quspect__render_circuit_svg` 和 `mcp__quspect__run_sampling`。
下文使用工具短名。不要在终端中运行 MCP 工具。未登录时，请用户点击 QuPilot 登录 QuPai，
或输入 `/qupilot login`，不要索取或读取密钥。引用文件的相对路径从本技能所在的目录起算。

# QuSpect 线路 API(受限子集)

工具的 `code` 使用以下受限语法。

**受限的 quspect-python 子集**——不是完整 Python,也不是完整 quspect SDK。工具的 `code` 里不能
`import` 别的 quspect 类(Simulator/DAG/noise 模型都在工具背后,不用你导),也没有 `compose`、
`dagger`;只写「用 QuantumCircuit 的门方法搭一条线路」。完整 SDK 在本地环境中用,见上。

## 骨架

```python
from quspect import QuantumCircuit  # 唯一必需的 import
import math  # 可选,算角度用

qc = QuantumCircuit(name="bell")  # 必须建一个名为 qc 的 QuantumCircuit
qc.h(0).cx(0, 1).measure_all()  # 链式;采样前必须有测量
```

- 变量必须叫 `qc`,类型必须是 `QuantumCircuit`。
- 比特数**从用到的最大下标推断**:用了 qubit 3 → `num_qubits == 4`,允许跳号。
- 方法链式返回 `self`,可 `qc.h(0).cx(0,1)` 连写。
- 采样(run_sampling / run_noisy_sampling)前线路**必须含测量**(`measure_all()` 或 `measure(...)`);
  给 `run_sampling` 的 `qasm` 要带 `creg` 和 `measure` 语句。

## 控制流(放开了)

支持正常 Python 控制流:`if`/`elif`/`else`、`for`、`while`、`def` 函数、`lambda`、
列表/字典推导。**写 oracle 直接用 `if`**:

```python
target = 5  # |101>
for i in range(3):
    if not (target >> i) & 1:  # target 里为 0 的比特
        qc.x(i)  # 翻上去,凑成全 1 好做多控
```

**不能用**(受限环境):`import`(除开头两句)、`try/except`、`class`、`with`、`match`、
`open`/`eval`/`getattr` 等内置、下划线/双下划线属性(`.__class__` 等)、以及门方法/
`math` 之外的任意 `.属性`——**`list.append` / `dict.get` / `str.format` 这类普通方法
也在"任意 `.属性`"之列,一律被拒**(报 `attribute 'append' is not allowed`);要攒列表
用推导式或 `xs = xs + [v]`。源码上限 32KB、300 有效行(空行与纯注释行不计)、2000 个语法树节点;门多时用循环配角度列表,不要一行一个门。

## 线上服务的范围

线上采样、变分求解、哈密顿量演化编译和拓扑映射至多 6 个量子比特。更宽的线路先读 `sandbox-sdk`。
`get_statevector` 至多 12 个量子比特，`get_density_matrix` 至多 6 个。
绘图和导出至多 256 个操作，QASM 至多 64 KiB。采样至多 100 万 shots。
采样前绑定全部参数并加入测量。保留用户指定的 shots 和随机种子。
计数键左起第一个字符是 q0。频率等于该结果的计数除以实际 shots。对照两次实验时按各自返回的计数列表。
单一测量基的计数无法证明纠缠。Bell 态和等概率的 |00⟩、|11⟩ 经典混合态都能产生相同的 Z 基分布。
只问能否证明时，用这个反例简短回答即可。不要推断混合比例，或展开未要求的实验。
若明确询问怎样区分上述两个理想态，可比较两个比特同时测 X 的联合结果。只把一侧改成 X、另一侧仍测 Z，无法区分。
解释两比特采样时以实际计数为准。00、11 为同值，01、10 为异值。种子相同不保证不同线路的计数相同。

## 门集(完整清单)

`inspect_circuit` 可随时自检你搭出来的线路。门方法:

- 单比特固定:`id h x y z s sdg sx sxdg t tdg`(`sx` 是 √X)
- 单比特参数化:`rx(θ,q) ry(θ,q) rz(θ,q) p(θ,q) u1(λ,q) u2(φ,λ,q) u3(θ,φ,λ,q)`
- 双比特:`cx(c,t) cz(c,t) swap(a,b) cp(θ,c,t) rzz(θ,a,b) rxx(θ,a,b) ryy(θ,a,b)`
  (后三个按展开计数,分别算 3、7、7 个操作)
- 受控旋转:`crx(θ,c,t) cry(θ,c,t) crz(θ,c,t) cu3(θ,φ,λ,c,t)`
- 三比特:`ccx(c1,c2,t)`(Toffoli)
- 测量/结构:`measure(qubits,clbits) measure_all() barrier(*qubits)`
- 噪声信道(仅 run_noisy_sampling 用):`bit_flip phase_flip bit_phase_flip depolarize
  pauli_error amplitude_damp phase_damp generalized_amplitude_damp`

**没有的门 & 怎么办**(常见坑,详见 references/gate-set.md):
- 没有 `cu` → 用 `cu3(θ,φ,λ,c,t)`。
- 没有多控 Z / 多控相位门 → 用 `ccx` + `H`,或 `cp`+`cx` 链分解(见算法 skill)。
- 受控相位就用 `cp(θ,c,t)`(等价 diag(1,1,1,e^{iθ}))。

## 按需执行

- 画图用 `render_circuit_svg(code)`。只要线路图时无需采样。返回预览后不再画字符图，用户要源码才贴出代码。
- 实际采样用 `run_sampling(code, shots, seed)`，有噪声信道时用 `run_noisy_sampling`。画图和采样用同一份定义。
- dsh Web 会显示可交互的计数和概率图。简要说明主要结果，不重复粘贴文件、图表或代码。明确要求计数、频率或对比表时按要求列出。用户要求统计检验时才调用 `check_distribution` 或 `compare_distributions`。
- 计算态矢量、密度矩阵时用 `get_statevector`、`get_density_matrix`。检查门数和深度时用 `inspect_circuit`。
- 复杂算法读 `circuit-recipes`，变分计算读 `variational`，二值优化读 `ising-optimization`。
- 编译、导出、格式转换、复杂参数、工具限制和统计检验的详细用法见 `references/tool-details.md`。
- 更多门及其分解见 `references/gate-set.md`。
