"""Computes the H2 energy curve in the detail picture: VQE with the QuSpect SDK against the exact answer.

    uv run --python 3.12 --no-build-package pyscf --with quspect==0.6.4 --with pyscf --with scipy python h2.py

PySCF supplies the molecular integrals and the exact (FCI) energy. The SDK maps the Hamiltonian to qubits with
Jordan-Wigner and evaluates energy and gradient with its adjoint engine. Writes h2.json.
"""
import json, itertools
import numpy as np
from scipy.optimize import minimize
from pyscf import gto, scf, ao2mo, fci
from quspect import AdjointEngine, ObservableObjective, Parameter, QuantumCircuit, FermionOperator
from quspect.operators.transforms import jordan_wigner

theta = Parameter("theta")
ansatz = QuantumCircuit(name="h2").x(0).x(1).ry(theta, 2).cx(2, 3).cx(2, 0).cx(2, 1)
rows = []
for R in np.round(np.arange(0.30, 2.6001, 0.10), 2):
    mol = gto.M(atom=f"H 0 0 0; H 0 0 {R}", basis="sto-3g", unit="angstrom", verbose=0)
    mf = scf.RHF(mol).run()
    C = mf.mo_coeff
    h1 = C.T @ mf.get_hcore() @ C
    eri = ao2mo.restore(1, ao2mo.kernel(mol, C), 2)
    terms = {}
    def add(k, v):
        if abs(v) > 1e-12: terms[k] = terms.get(k, 0.0) + float(v)
    for p, q in itertools.product(range(2), repeat=2):
        for s in (0, 1): add(((2*p+s, 1), (2*q+s, 0)), h1[p, q])
    for p, q, r, t in itertools.product(range(2), repeat=4):
        for s1, s2 in itertools.product((0, 1), repeat=2):
            if (2*p+s1) == (2*r+s2) or (2*t+s2) == (2*q+s1): continue
            add(((2*p+s1, 1), (2*r+s2, 1), (2*t+s2, 0), (2*q+s1, 0)), 0.5 * eri[p, q, r, t])
    H = jordan_wigner(FermionOperator(terms))
    plan = AdjointEngine(dtype="float64").compile(ObservableObjective(ansatz, {"energy": H}))
    def f(x):
        r = plan.evaluate(x); return float(np.real(r.values[0])), np.asarray(np.real(r.jacobian[0]), dtype=float)
    best = min((minimize(f, np.array([x0]), jac=True, method="BFGS") for x0 in (0.1, -0.1)), key=lambda r: r.fun)
    e_fci = fci.FCI(mf).kernel()[0]
    rows.append({"r": float(R), "hf": float(mf.e_tot), "fci": float(e_fci), "vqe": float(best.fun + mol.energy_nuc()), "theta": float(best.x[0])})
    print(f"R={R:.2f}  HF {mf.e_tot:.6f}  VQE {rows[-1]['vqe']:.6f}  FCI {e_fci:.6f}  diff {(rows[-1]['vqe']-e_fci)*1000:.2e} mHa")
json.dump(rows, open("h2.json", "w"))
print("max |VQE-FCI| mHa:", max(abs(r["vqe"] - r["fci"]) for r in rows) * 1000, "| min at R =", min(rows, key=lambda r: r["vqe"])["r"])
