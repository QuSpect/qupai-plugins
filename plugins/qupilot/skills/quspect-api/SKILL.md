---
name: quspect-api
description: Read before writing or checking QuSpect circuits, gates, measurements or simulator code.
---

**默认在本机运行，是否登录 QuPai 都一样**：按 `sandbox-sdk` 写脚本，用 `show_result` 展示。本技能讲门集、比特序，以及线上工具
`code` 的写法。线上工具（下文用短名）用于芯片仿真，或本机不能运行 QuSpect、用户要求用 QuPai 时。这时用户同时要画图和采样，
就对同一条线路先调用 `render_circuit_svg`，再调用 `run_sampling`，先展示结果再简要解读。
只有要用线上工具时，才引导用户在客户端指定的入口完成 QuPai 授权。不要在对话中索取或读取密钥、密码或授权码。
引用文件的相对路径从本技能所在的目录起算。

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

## 芯片仿真

`list_device_emulators` 列出可仿真的芯片，每台带 T1、T2、单比特、CZ、读出保真度的中位数。`example` 为 true 的是虚构的
示例芯片：误差取常见水平，不是真机，回答里要说明，也不要由它推断任何真机。
`emulate_on_device(device, code 或 qasm, shots?, seed?)` 按真机提交时的布局编译线路，再用这台芯片的
门保真度、等待时的 T1/T2 衰减和读出误差模拟，返回与 `run_sampling` 相同的 counts，以及用到的物理比特、
脉冲和 CZ 数、芯片上的时长和 `estimated_fidelity`。线路里不要写噪声信道。结果是仿真，不是真机运行；
有校准日期时要写明。结果里的 `ideal` 是同一条线路、同样 shots 和 seed 的无噪声 counts，卡片会把两者并排画出，不必再单独采样。
没有 `ideal` 时用 `run_sampling` 得到；需要距离指标时用 `compare_distributions`。

要改变芯片的噪声，线路不动，用工具的两个参数（参数表里有时才可用）：`noise_scale` 把芯片的每一项误差乘以这个
倍数（0 无噪声，1 为校准状态，2 为两倍误差，至多 100）；`calibration_overrides` 给整块芯片的每个比特或耦合器
换一个假设值，可用 `t1_us`、`t2_us`、`single_qubit_fidelity`、`cz_fidelity`、`readout_fidelity_0`、
`readout_fidelity_1`。先换值，再乘倍数；布局不变。这样的结果 `as_calibrated` 为 false，不是芯片校准
状态下的结果，报告时写明改了什么。找主要误差来源或做零噪声外推时，读 `references/chip-noise-study.md`。

## 线上服务的范围

线上采样至多 20 个量子比特(噪声采样 `montecarlo` 20 个、`density` 11 个),变分求解至多 23 个,每次调用至多 35 秒。
更宽或更久的计算在本机做（`sandbox-sdk`）。`get_statevector` 至多 12 个量子比特，`get_density_matrix` 至多 6 个。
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
- 优先使用客户端展示的图表或工具返回的本地图表。简要说明主要结果，不重复粘贴文件、图表或代码。明确要求计数、频率或对比表时按要求列出。用户要求统计检验时才调用 `check_distribution` 或 `compare_distributions`。
- 计算态矢量、密度矩阵时用 `get_statevector`、`get_density_matrix`。检查门数和深度时用 `inspect_circuit`。
- 复杂算法读 `circuit-recipes`，变分计算读 `variational`，二值优化读 `ising-optimization`。
- 编译、导出、格式转换、复杂参数、工具限制和统计检验的详细用法见 `references/tool-details.md`。
- 更多门及其分解见 `references/gate-set.md`。
