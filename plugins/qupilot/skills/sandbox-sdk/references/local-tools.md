# 线上工具在本机的写法（quspect 0.6.4）

除了芯片仿真和真机运行，线上工具做的事在本机都能做。输入格式相同：同一份线路、同一个 Pauli 串列表、同一个矩阵。
同一条线路用同一个 `seed` 和 `shots`，本机采样的计数与线上一致。

| 线上工具 | 本机写法 |
| --- | --- |
| `render_circuit_svg` | `draw_svg_circuit(qc).to_file("x.svg")`，再用 `show_result` 展示 |
| `draw_text_circuit` | `print(qc.draw())` |
| `run_sampling` | `Simulator(seed=7).run(qc, shots=1024)`，计数存成 JSON，再用 `show_result` 展示 |
| `run_noisy_sampling` | 线路里写信道，或用 `quspect.noise` 的噪声模型，见 `references/simulate.md` |
| `get_statevector` | `Simulator().statevector(qc)` |
| `get_density_matrix` | `DensityMatrixSimulator().density_matrix(qc)` |
| `inspect_circuit` | `qc.num_qubits`、`qc.num_clbits`、`qc.parameters`，遍历 `qc` 数门 |
| `export_qasm`、`import_qasm` | `QASM2Exporter().export(qc)`、`qasm2_loads(text)`（`quspect.ir`） |
| `export_qsal` | `quspect.ir.dumps(qc)` |
| `build_qft` | `quspect.algorithms.build_qft_circuit(n, inverse=False, include_swaps=True)` |
| `generate_random_circuit` | `quspect.transpiler.generate_random_circuit(n, depth, seed=0)` |
| `optimize_circuit`、`transpile_circuit` | `transpile()`，见 `references/compile.md` |
| `compile_hamiltonian_evolution` | `compile_evolution()`，见 `references/hamsim.md` |
| `fermion_to_qubit` | `jordan_wigner(op)`、`bravyi_kitaev(op, n_qubits=N)`，见 `references/simulate.md` |
| `vqe_optimize`、`expectation_gradient` | 下文的 `vqe`，更多见 `references/variational.md` |
| `solve_qubo`、`solve_ising` | 下文的 `solve_qubo`、`solve_ising`，建模层见 `references/optimization.md` |
| `check_distribution`、`compare_distributions` | `compare_results(a, b)` 画对比图。TVD 按下文算，并同时报告 shots |
| `list_device_emulators`、`emulate_on_device` | **本机没有**：仿真在 QuPai |
| `live_chips`、`chip_calibration` | **本机没有**：芯片的实时状态和校准来自 QuPai。选芯片的计算在本机，见 real-chips 技能 |

## VQE 与 QAOA

```python
import numpy as np
from scipy.optimize import minimize
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, QubitOperator


def vqe(qc, hamiltonian, seed=7, starts=4):
    """qc 带 Parameter、不含测量；hamiltonian 是 [{"pauli", "qubits", "coeff"}]。返回最低能量、参数、各起点的能量。"""
    op = QubitOperator()
    for t in hamiltonian:
        op = op + QubitOperator.from_pauli_string(t["pauli"], t["coeff"], qubits=tuple(t["qubits"]))
    plan = AdjointEngine().compile(ObservableObjective(qc, {"energy": op}))
    names = [p.name for p in plan.parameter_order]

    def loss(x):
        ev = plan.evaluate(x)
        return ev.value("energy"), ev.derivative("energy")

    rng = np.random.default_rng(seed)  # 全零常是驻点，从小随机数起步
    runs = [minimize(loss, rng.uniform(-0.3, 0.3, len(names)), jac=True, method="BFGS") for _ in range(starts)]
    best = min(runs, key=lambda r: r.fun)
    return best.fun, {n: float(v) for n, v in zip(names, best.x)}, [r.fun for r in runs]


t0, t1 = Parameter("t0"), Parameter("t1")
qc = QuantumCircuit(name="ansatz").ry(t0, 0).ry(t1, 1).cx(0, 1)
hamiltonian = [{"pauli": "", "qubits": [], "coeff": -1.0}, {"pauli": "Z", "qubits": [0], "coeff": 0.5},
               {"pauli": "ZZ", "qubits": [0, 1], "coeff": 0.2}]
print(vqe(qc, hamiltonian))  # 最低能量 -1.7
```

各起点的能量不一致时，说明有局部极小，增加 `starts` 或换 ansatz。

## QUBO 与 Ising

```python
import numpy as np
from quspect.optimization import (NativeIsingSolver, bqm_from_qubo_matrix, bqm_to_ising, compile_hardware_ising,
                                  spin_samples_to_binary)


def solve_qubo(matrix, num_reads=64, sweeps=1000, seed=7):
    """最小化 x^T Q x。返回去重后的 (目标值, 比特, 次数)，按目标值升序。"""
    Q = np.asarray(matrix, dtype=float)
    model = compile_hardware_ising(bqm_to_ising(bqm_from_qubo_matrix(Q)))
    result = NativeIsingSolver(seed=seed, num_reads=num_reads, sweeps=sweeps).solve(model)
    bits, times = np.unique(spin_samples_to_binary(result.logical_samples), axis=0, return_counts=True)
    value = np.einsum("ri,ij,rj->r", bits, Q, bits)
    return [(float(value[k]), bits[k].tolist(), int(times[k])) for k in np.argsort(value, kind="stable")]


def solve_ising(fields, couplings, **options):
    """最小化 h·s + Σ J s_i s_j，s = ±1；couplings 是 [[i, j, J], ...]。返回 (目标值, 自旋, 次数)。"""
    h = np.asarray(fields, dtype=float)
    Q, shift = np.diag(2 * h), -float(h.sum())  # s = 2x - 1
    for i, j, J in couplings:
        Q[i, j] += 4 * J
        Q[i, i] -= 2 * J
        Q[j, j] -= 2 * J
        shift += J
    return [(value + shift, [2 * b - 1 for b in bits], times) for value, bits, times in solve_qubo(Q, **options)]


print(solve_qubo([[-2, 2, 2], [0, -2, 2], [0, 0, -2]])[0])  # 三角形最大割：目标值 -2
print(solve_ising([0, 0, 0], [[0, 1, 1], [0, 2, 1], [1, 2, 1]])[0])  # 同一问题：目标值 -1
```

本机的退火温度表与线上工具不同，读数的分布会不一样。两边都是启发式求解：小规模都要用穷举核对。
本机不限 64 个变量。

## 比较两组计数

```python
def tvd(a, b):
    """总变差距离，0 相同，1 不相交。"""
    na, nb = sum(a.values()), sum(b.values())
    return sum(abs(a.get(k, 0) / na - b.get(k, 0) / nb) for k in a.keys() | b.keys()) / 2


print(tvd({"00": 500, "11": 500}, {"00": 520, "11": 480}))  # 0.02
```

有限的 shots 本身就会产生非零的 TVD，所以两组结果不同不等于分布不同。需要检验时，把两组计数合并后随机重分若干次，
看观测到的 TVD 落在什么位置。
