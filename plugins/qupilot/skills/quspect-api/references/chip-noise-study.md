# 芯片噪声研究：上真机之前先看清噪声

一条线路在真机上会得到什么、损失主要来自哪种误差、外推能挽回多少，都可以先在芯片仿真上回答。全程是仿真，
不产生真机作业。五步用同一条线路、同一个 `seed` 和 `shots`，这样各步之间的差别只来自噪声。

需要 `emulate_on_device` 提供 `noise_scale` 和 `calibration_overrides` 两个参数（qupai-mcp-quspect 0.15.0 起）。
工具的参数表里没有它们时，只做第 1、2 步，并告诉用户这个 QuPai 还不能改变仿真的噪声。

## 1. 理想结果

第 2 步的结果带有 `ideal`（同一线路的无噪声 counts）时直接用它，没有时用 `run_sampling(code, shots, seed)`。定一个要跟踪的量，例如落在正确结果上的 shots 比例（GHZ：全 0 和全 1 之和），
或由 counts 算出的某个期望值。后面每一步都报告这同一个量。

## 2. 芯片校准状态下的结果

`list_device_emulators()` 选芯片：示例芯片（`example` 为 true）要在报告里说明是虚构的，真机则记下校准日期。`emulate_on_device(device, code, shots, seed)` 得到校准状态下的
counts、`physical_qubits`、`compiled`（脉冲数、CZ 数、时长）和 `estimated_fidelity`。用 `compare_distributions`
与第 1 步对比，说明差别超出了 shot 噪声多少。

## 3. 哪种误差代价最大（假设实验）

每次只改一类指标，其余不动，用 `calibration_overrides` 给整块芯片换一个值：

| 假设 | `calibration_overrides` |
| --- | --- |
| CZ 更好 | `{"cz_fidelity": 0.999}` |
| 读出更好 | `{"readout_fidelity_0": 0.999, "readout_fidelity_1": 0.999}` |
| 相干时间更长 | `{"t1_us": 100, "t2_us": 100}` |
| 单比特门更好 | `{"single_qubit_fidelity": 0.9999}` |

取值参考 `list_device_emulators` 给出的中位数，改到比它明显好的水平。跟踪量回升最多的那一类就是这条线路在这块
芯片上的主要误差来源。线路的布局始终按公布的校准决定，所以各次用的是同一批物理比特。

## 4. 噪声序列与零噪声外推

`noise_scale` 取 1、1.5、2、3 各跑一次（同一 `seed`、`shots`）。把跟踪量对 `noise_scale` 拟合后外推到 0：
衰减不大时用直线，衰减明显时对它取对数再拟合直线（指数外推）。两种都算出来，差别就是外推本身的不确定度。

仿真里可以直接验证外推：再跑一次 `noise_scale=0`，它就是这个布局上的无噪声结果。真机上没有这一步，
噪声只能靠拉长脉冲或折叠门来放大，这里的线性放大是模型，不等于真机上的放大方式，要向用户说明。

## 5. 真机对照（可选，由用户决定）

读 real-chips 技能。用户开启芯片会话后，在第 2 步的 `physical_qubits` 上运行同一条线路，再用
`compare_distributions` 把真机 counts 与第 2 步的仿真 counts 对比：仿真是按某一天的校准做的，芯片会漂移，
两者的差别本身就是结论的一部分。

## 报告

- 一张表：理想、校准状态、每个假设、每个 `noise_scale`、两种外推值，各自的跟踪量。
- 写明芯片、校准日期、物理比特、shots 和 seed。
- 凡是 `as_calibrated` 为 false 的结果，都写明改了什么，不要说成“芯片上的结果”。
- 全部是仿真；只有第 5 步的真机 counts 是硬件结果。
