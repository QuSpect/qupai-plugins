## 可用的量子工具(何时调哪个)

- `render_circuit_svg(code)` 保存线路图、源码和可用的导出。在简短解读前给出图表或本地预览链接。
  需要分析时，只读取返回的源码或 QASM 路径。

- `run_sampling(code 或 qasm, shots, seed?, parameters?, label?)` — 理想采样,拿 counts。**答前用它验证输出分布符合预期**(如 Grover 应集中在目标态)。`code` 和 `qasm` 二选一。`counts` 只留最高频的 4096 种结果,并列的按 seed 取舍:`distinct_outcomes` 是真实种数,`truncated` 为真时 counts 之和小于 shots,`check_distribution` / `compare_distributions` 会拒绝,先减 shots 或比特,或比较至多 12 比特的边缘分布。超过 12 比特且恰好 4096 个键的输入看上去就是截断结果,`truncated` 为假时要把这次运行的 shots 一起传给这两个工具才放行。
- `run_noisy_sampling(code, ...)` 用于有噪声信道的线路。可用 `montecarlo`(至多 20 比特)或精确的 `density`(至多 11 比特)。
  仅接受 `code`。
- `list_device_emulators()` / `emulate_on_device(device, code 或 qasm, shots?, seed?, parameters?, label?, noise_scale?, calibration_overrides?)` — 在仿真芯片上跑线路:
  按真机提交时的布局编译，再用芯片的门、CZ 和读出保真度及 T1/T2 模拟。`device` 取前者列出的名字(如
  `quspect/example-16`)。`example` 为 true 的是虚构的示例芯片，误差取常见水平，不代表任何真机，回答里要说明。编译后至多 20 比特。返回 counts、`physical_qubits`、`compiled`(脉冲数、CZ 数、
  `duration_ns`)、`estimated_fidelity`、`device.calibrated_at`。这是仿真，不是真机结果。
  `noise_scale`(0 到 100，默认 1)把每项误差乘以该倍数；`calibration_overrides` 给整块芯片换假设值(`t1_us`、`t2_us`、
  `single_qubit_fidelity`、`cz_fidelity`、`readout_fidelity_0`、`readout_fidelity_1`)。用了任一个，结果里
  `as_calibrated` 为 false，并带回 `noise_scale` 和 `calibration_overrides`。

- `get_statevector(code 或 qasm, parameters?)` — 精确振幅(`[re, im]`),忽略测量,不收噪声信道。比特序与 counts 键相反,结果的 `bit_order` 写明,换算见 references/gate-set.md。
- `get_density_matrix(code 或 qasm, parameters?)` — 精确密度矩阵和 `purity`,收噪声信道,用于混合态与开放系统。比特序同上。
- `check_distribution(counts, theoretical, alpha?, shots?)` — counts 对理论分布(键最左是 q0)。看 `success`:三项检验都过 α/3 才成立,所以 α 是整个判定的误报率,比特多时也成立。`chi2_p_value` 是不分组的全部态卡方,`tvd_p_value` 是到理论分布的 TVD,两者用从理论分布抽样的同一批蒙特卡洛标定:卡方按 1/p 加权,抓稀有态上的命中;TVD 不加权,抓有概率的态之间的搬动。`max_state_p_value` 是最偏离的态或单比特边际的精确二项检验,按态数加比特数校正,抓被后选择或卡死的比特。不一致时 `analysis` 写明由哪项检验判定。`chi2_p_value` 和 `tvd_p_value` 都为 null 表示 shots 太少、任何数据都到不了 α/3,判定只来自逐态与边际检验;超过 2^62 shots 时只有 `tvd_p_value` 为 null。观测到理论概率为 0 的态直接失败,这时三个 p 值都是 null;理论只有一个态时也是。`success` 为真只说明这些 shots 下没测出偏差,不是证明相同。`|z| > 3` 只是诊断,不算失败。`shots` 传这次运行的 shots:counts 之和与它不等时拒绝,任何规模都一样;恰好 4096 个键、超过 12 比特的完整结果要带上它才放行。`alpha` 小到抽样分辨不了时工具拒绝并给出最小可用值(4096 态约 3.1e-4,256 态约 2e-5)。
- `compare_distributions(counts_a, counts_b, alpha?, shots_a?, shots_b?)` — 两组 counts 定量比较,别目测。看 `verdict`:p 值都用合并 counts 的同一批可复现置换标定。shots 相等时只看 `chi2_p_value`,低于 α 就是 `different`;shots 不等时再加 `tvd_p_value`(高频态之间的搬动)和 `concentration_p_value`(一组比另一组更集中,按合并计数排序后两组累积份额的最大差,只给 noisy 一侧加 shots 时靠它),三项有一项低于 α/3 就是 `different`,等 shots 时这两项为 null。所以 α 始终是整个判定的误报率,`different` 不管 `sparse_share` 多大,`analysis` 写明是哪一项。完全相同的两组 counts 不会判成 `different`。`inconclusive`(此时 `consistent` 为 null)是都没拒绝,但 `sparse_share` 超过 0.2,即两成以上 shots 落在只出现一两次的态上,这部分测不出差异,不要报成一致,增加 shots 或减比特再比。`sparse_share` 先把 shots 多的一侧折算到少的一侧的 shots 再合并,大基线盖不住稀疏的小样本;shots 相等时就是直接合并的占比。其余是 `consistent`,也只表示这些 shots 下没测出差异,不等于两组相同:shots 少时大差异也读成一致(1 比特 0.5 对 0.8、各 10 shots,约 96% 读成 `consistent`),藏在 `sparse_share` 这部分 shots 里的差异同样看不见,要把 shots 和 `sparse_share` 一起报出。报 TVD 和保真度时带上 `tvd_noise_baseline`、`fidelity_noise_baseline`(总 shots 达 1e9 时为 null)。`shots_a`、`shots_b` 各管一侧,规则同 `check_distribution` 的 `shots`。`alpha` 太小同样被拒绝并给出最小可用值。
- `inspect_circuit(code 或 qasm)` — 比特/门统计/参数,不确定结构时自检。
- `optimize_circuit(code)` — DAG 优化 + 门缩减统计,返回 `qsal` 和 `qasm`,线路没有 QASM 形式(噪声、未绑定参数)时看 `export_errors.qasm`。输出保持输入比特数:优化清空最高比特时末尾多一条 barrier 占位,不计入 `optimized_instructions`,全部抵消的线路也能导出。优化后的 `qasm` 可直接传给模拟工具。
- `export_qasm(code)` / `export_qsal(code)` — 用户单独要求格式转换或互操作时用;已有的导出无需重复调用。OpenQASM 2.0 仅用于该格式能表达的线路,QSAL 可保留噪声信道和符号参数。`import_qasm(qasm)` 只解析,返回 QSAL 和统计,不运行;要模拟就把 QASM 传给 `run_sampling`、`get_statevector`、`get_density_matrix` 的 `qasm` 参数。
- `build_qft(num_qubits, inverse?, include_swaps?)` — 精确 QFT/IQFT(至多 16 比特),见 `skill({"name":"circuit-recipes"})`。`generate_random_circuit(num_qubits, depth, seed?, ...)` — 可复现的随机线路(至多 16 比特、深度 64)。两者都返回 `qasm`,传给 `get_statevector` 即可;给 `run_sampling` 前补 `creg` 和 `measure`。
- `transpile_circuit(code, coupling_map, num_qubits, optimization_level?, native_gates?, seed?, initial_layout?)` — QuSpect `transpile()` 编译到设备:布局搜索、SABRE 路由、按级优化。`optimization_level` 0 只路由,1 加轻量消减,2(默认)加三比特块重综合、相位折叠和路由后优化,3 再搜多组布局与路由(含全局 beam 搜索路由)、取两比特门最少的。`native_gates` 是设备门集(如 `["cz", "rz", "sx", "x"]`),给了输出就只用这些门;门集要有纠缠门(cz 或 cx)和通用单比特集({rz, sx}、{rz, h}、{rz, rx}、{rz, ry}、{rx, ry}、只有 u2、只有 u3),不够时工具转出 QuSpect 的拒绝原因。不给 `native_gates` 时输出保留 cx、cz、u3 等通用门,2 级的折叠类优化也不跑。`initial_layout` 固定 π[逻辑]=物理,不再搜布局。`routed_qasm` / `routed_qsal` 在物理比特上,宽度等于整台设备(最高比特空闲时末尾多一条 barrier,计入 `num_instructions`)。`initial_mapping` / `final_mapping` 只列逻辑比特,π[逻辑]=物理;路由借用的设备比特在 `workspace_qubits`。末尾的 SWAP(含线路自带的)被吸收进 `final_mapping`、不执行,所以 `swap_count`(输出里剩下的 swap 门)常为 0;`inserted_swap_count` 是路由插入的 SWAP(分解、合并前)。另给 `num_two_qubit_gates`、`two_qubit_depth`、`num_gates`、`depth`。含噪声信道的线路被拒绝(结果是 OpenQASM 2.0,装不下信道):先编译理想线路,再把噪声加到物理比特上。输入里的 barrier 保留,落在它的线被路由到的设备比特上;id 门只在输出保留通用门时留下,给了 `native_gates` 就丢掉。更大的线路、别的编译设置或与 qiskit 对比,在本地环境写。
- `compile_hamiltonian_evolution(hamiltonian, time, steps 或 eps, order?, term_order?, coupling_map?, num_qubits?, native_gates?, initial_ones?, measure?)` — 把 exp(−iHt) 编成线路:乘积公式(1、2、4 阶),在设备上做 Pauli 网络综合或 CX 阶梯,取两比特门少的。`hamiltonian` 是实系数的 `[{pauli, qubits, coeff}]`,`fermion_to_qubit` 结果的 `["paulis"]` 直接可用。给 `steps`(1~200),或给 `eps` 让它找满足误差的最少步数:12 比特以内按模拟的态误差,更大用对易子上界(`error_metric` 写明);模拟只搜到时间容得下的步数(12 比特 60 个随机项到 128 步、512 项到 14 步,演化时间很长或系数很大时不模拟),之后由上界决定,`compile_note` 会写明;`term_order="auto"` 配 `eps` 自动挑项序。`time` 可以为负(按 −H、|t| 编译,步数与误差估计同正时间)。不给设备时是全连通 + CZ 门集。`initial_ones` 列出从 |1⟩ 开始的逻辑比特(如 Néel 态 `[1, 3]`),`measure=true` 把逻辑比特 q 读到经典位 q,`qasm` 就能直接给 `run_sampling`。返回 `steps`、`num_two_qubit_gates`、`two_qubit_depth`、`depth`、`error_estimate`(给 `steps` 时为 null)、`initial_mapping` / `final_mapping`(同 `transpile_circuit`)、`compile_path`、`compile_note` 和 `qasm`;线路超过 64 KiB 或 65536 操作时 `qasm` 为 null 并给 `qasm_omitted`。网络综合编一步再重复;小公式(这样编出来不超过 256 个两比特门、512 个旋转)还会整体编一次,取两比特门最少的。一次调用至多 35 秒:公式太大在编译前被拒绝并给出放得下的步数,照着减步数、放宽 `eps` 或降阶;网络综合的搜索量是固定的,稠密哈密顿量可能比本地环境多几个百分点的门。时间仍不够时返回先编好的 CX 阶梯线路,`compile_path` 为 `"ladder_time_limit"`(QuSpect 的网络综合出错时为 `"ladder_network_failed"`,正常为 `"default"`),原因在 `compile_note`:这时要如实说明拿到的是阶梯线路,两比特门可能偏多。扫时间、对比精确演化、换编译设置、更大的公式在本地环境做。
- `fermion_to_qubit(terms, mapping, simplify?, num_modes?)` — 费米子算符→Pauli 串(输入是结构化 terms,`coeff` 是数或 `[re, im]`)。`num_modes` 是系统模式数(1~64,默认最高模式 + 1):Bravyi-Kitaev 下同一计算的所有算符必须用同一个值。复系数项带 `coeff_imag`,厄米算符没有。
- `vqe_optimize(ansatz_code, hamiltonian, ...)` — 变分求基态能量/QAOA(写 ansatz + Pauli 串
  哈密顿量,工具内跑精确梯度+BFGS)。`expectation_gradient(...)` — 单点期望值+梯度。详见
  `skill({"name":"variational"})`。
- `solve_qubo` / `solve_ising` — 经典模拟退火,见 `skill({"name":"ising-optimization"})`。

渲染工具表示传入源码的**定义线路**,不会应用另一条采样调用的 `parameters`。
解释某次执行时结合其实际参数绑定;编译后的物理线路还要结合编译结果及映射。
OpenQASM 2.0 不能表达噪声信道或未绑定的符号参数;该格式不可用时解释原因,仍保留原图、
源码和可用的 QSAL。不要为了画图或导出删掉噪声信道、测量或其他操作,也不要把符号参数
任意替换成数值。若渲染或某种导出不支持某项结构,如实说明限制,保留完整原始线路。
