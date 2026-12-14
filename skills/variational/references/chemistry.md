# 分子基态(VQE + PySCF / OpenFermion)

先检查 pyscf、openfermion 和 openfermionpyscf。

## 1. 本地环境:哈密顿量和 ansatz 写成文件

改开头三行(几何、基组、冻结核心与活性空间),整段在本地环境跑。它写出 `hamiltonian.json`
(`vqe_optimize` 的 Pauli 串列表)、`ansatz.py`(给 `ansatz_code` 的线路代码)和 `reference.json`
(HF、FCI 能量与规模)。ansatz 是 Hartree-Fock 参考态加每个保自旋的单、双激发一个参数(一步
Trotter 的 UCCSD);每个激发的 Jordan-Wigner 串彼此对易,所以每串一个 Pauli 指数门对这个激发是精确的。

```python
import json
from openfermion import FermionOperator, MolecularData, get_fermion_operator, jordan_wigner
from openfermionpyscf import run_pyscf

GEOMETRY = [("H", (0, 0, 0)), ("H", (0, 0, 0.735))]   # Å
BASIS = "sto-3g"
FROZEN, ACTIVE = None, None    # 大分子:冻结核心与活性空间,如 LiH 取 [0] 与 [1, 2, 5]

mol = run_pyscf(MolecularData(GEOMETRY, BASIS, multiplicity=1, charge=0), run_scf=True, run_fci=True)
fermion = get_fermion_operator(mol.get_molecular_hamiltonian(occupied_indices=FROZEN, active_indices=ACTIVE))
n_qubits = 2 * len(ACTIVE) if ACTIVE else mol.n_qubits
n_electrons = mol.n_electrons - 2 * len(FROZEN or [])

# 哈密顿量:vqe_optimize 的 Pauli 串列表(OpenFermion 的自旋轨道交错:0α 0β 1α 1β ...)
hamiltonian = []
for term, c in jordan_wigner(fermion).terms.items():
    assert abs(c.imag) < 1e-10, (term, c)
    if abs(c.real) > 1e-10:
        hamiltonian.append({"pauli": "".join(p for _, p in term), "qubits": [q for q, _ in term], "coeff": float(c.real)})

# ansatz:Hartree-Fock 参考态 + 每个保自旋的单、双激发一个参数,exp(t (T - T†));
# 一个激发的 Jordan-Wigner 串彼此对易,每串一个 Pauli 指数门(gadget),对这个激发是精确的
occ, vir = range(n_electrons), range(n_electrons, n_qubits)
excitations = [((a, 1), (i, 0)) for i in occ for a in vir if a % 2 == i % 2]
excitations += [((a, 1), (b, 1), (j, 0), (i, 0)) for i in occ for j in occ if i < j
                for a in vir for b in vir if a < b and a % 2 + b % 2 == i % 2 + j % 2]
table = []
for k, e in enumerate(excitations):
    dagger = tuple((q, 1 - d) for q, d in reversed(e))
    for term, c in jordan_wigner(FermionOperator(e) - FermionOperator(dagger)).terms.items():
        if abs(c) > 1e-12:   # 系数是 i·w:exp(i t w P) = exp(-i (-2 w t)/2 P)
            ops, lo = dict(term), term[0][0]
            table.append(("".join(ops.get(q, "I") for q in range(lo, term[-1][0] + 1)), lo, round(-2 * c.imag, 12), k))

ansatz = f'''from quspect import QuantumCircuit, Parameter
qc = QuantumCircuit(name="ucc")
for q in range({n_electrons}):
    qc.x(q)
t = [Parameter("t%d" % k) for k in range({len(excitations)})]
TABLE = {table!r}
for pauli, start, angle, k in TABLE:
    qs = [start + n for n, p in enumerate(pauli) if p != "I"]
    ps = [p for p in pauli if p != "I"]
    for p, q in zip(ps, qs):
        if p == "X":
            qc.h(q)
        elif p == "Y":
            qc.rx(math.pi / 2, q)
    for a, b in zip(qs, qs[1:]):
        qc.cx(a, b)
    qc.rz(angle * t[k], qs[-1])
    for a, b in reversed(list(zip(qs, qs[1:]))):
        qc.cx(a, b)
    for p, q in zip(ps, qs):
        if p == "X":
            qc.h(q)
        elif p == "Y":
            qc.rx(-math.pi / 2, q)
'''
json.dump(hamiltonian, open("hamiltonian.json", "w"))
open("ansatz.py", "w").write(ansatz)
json.dump({"hf": mol.hf_energy, "fci": mol.fci_energy, "params": len(excitations), "terms": len(hamiltonian),
           "qubits": n_qubits}, open("reference.json", "w"))
print(f"{n_qubits} 比特,{len(hamiltonian)} 项,{len(excitations)} 个参数;HF {mol.hf_energy:.10f},FCI {mol.fci_energy:.10f} Ha")
```

## 2. 工具:vqe_optimize

`read` 两个文件,把 `ansatz.py` 的内容作为 `ansatz_code`、`hamiltonian.json` 的列表作为 `hamiltonian`,
`initial_params` 给每个 `t0, t1, …` 一个 0.01:

```
vqe_optimize(ansatz_code=<ansatz.py>, hamiltonian=<hamiltonian.json>, initial_params={"t0": 0.01, "t1": 0.01, "t2": 0.01})
```

成员会看到收敛图。工具的上限:至多 64 个参数、512 项、23 比特(迭代多的优化约到 20),`ansatz_code` 至多 2000 个语法节点
(这段生成的代码 15 个参数约 880 个)。超出时先缩活性空间;仍不够就在本地环境用同一个引擎跑(下一节,
也见 `quspect:sandbox-sdk` 的 `references/variational.md`)。

## 3. 本地环境自检或代替工具

同一个目录里接着跑:用 `vqe_optimize` 背后的 `AdjointEngine` 和 BFGS 求最低能量,与 FCI 比较。

```python
import json, math
import numpy as np
from scipy.optimize import minimize
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, QubitOperator

ns = {"QuantumCircuit": QuantumCircuit, "Parameter": Parameter, "math": math}
exec(open("ansatz.py").read(), ns)
terms = json.load(open("hamiltonian.json"))
energy = QubitOperator({tuple(zip(t["qubits"], t["pauli"])): t["coeff"] for t in terms})
plan = AdjointEngine(dtype="float64").compile(ObservableObjective(ns["qc"], {"energy": energy}))

def f(x):
    r = plan.evaluate(x)
    return float(r.values[0]), np.asarray(r.jacobian[0], dtype=float)

res = minimize(f, np.full(len(plan.parameter_order), 0.01), jac=True, method="BFGS")
ref = json.load(open("reference.json"))
print(f"VQE {res.fun:.10f} Ha,FCI {ref['fci']:.10f},差 {(res.fun - ref['fci']) * 1000:.2e} mHa,{res.nit} 轮")
assert abs(res.fun - ref["fci"]) < 1.6e-3
```

## 报告

- 写 HF、VQE、FCI(PySCF 的)三个能量和 VQE 与 FCI 之差(mHa);化学精度是 1.6 mHa。
- 冻结核心或取活性空间时,ansatz 只能达到这个空间里的精确能量,与全空间 FCI 的差来自空间截断,
  报告时说明。
- 能量单位是 Hartree,已含核排斥能(`get_molecular_hamiltonian` 的常数项)。

本 ansatz 在示例环境里经 `vqe_optimize` 实测(初值全 0.01):

| 体系 | 比特 | 项 | 参数 | 轮 | VQE − FCI |
| --- | --- | --- | --- | --- | --- |
| H₂ STO-3G,0.735 Å | 4 | 15 | 3 | 6 | 0 |
| H₂ 6-31G,0.735 Å | 8 | 185 | 15 | 14 | 0 |
| LiH STO-3G,1.595 Å,冻结 1s,活性轨道 [1, 2, 5] | 6 | 118 | 8 | 11 | 1.26 mHa |
| LiH STO-3G,1.595 Å,冻结 1s,活性轨道 [1, 2, 3, 5] | 8 | 193 | 15 | 14 | 0.73 mHa |

LiH 两行在各自活性空间里与精确能量的差小于 1e-9 mHa。
