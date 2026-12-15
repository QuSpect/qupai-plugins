"""Runs three of the four examples in the detail picture with the open-source QuSpect SDK.

    uv run --with quspect==0.6.4 python results.py

Writes data.json (counts and the Max-Cut answer) and grover.svg (the circuit as the SDK draws it).
Every run is seeded, so the numbers in the picture can be reproduced.
"""
import itertools
import json
import numpy as np
from quspect import QuantumCircuit, Simulator
from quspect.simulation import DensityMatrixSimulator
from quspect.noise import depolarizing_model
from quspect.visualization import draw_svg_circuit
from quspect.optimization import NativeIsingSolver, IsingProblem
out = {}

# 1. Grover search for |101> on 3 qubits, two iterations
def grover(marked="101", iters=2, measure=True):
    n = len(marked); qc = QuantumCircuit(name="grover")
    for q in range(n): qc.h(q)
    for _ in range(iters):
        for q, b in enumerate(marked):
            if b == "0": qc.x(q)
        qc.h(n - 1); qc.ccx(0, 1, n - 1); qc.h(n - 1)
        for q, b in enumerate(marked):
            if b == "0": qc.x(q)
        for q in range(n): qc.h(q)
        for q in range(n): qc.x(q)
        qc.h(n - 1); qc.ccx(0, 1, n - 1); qc.h(n - 1)
        for q in range(n): qc.x(q)
        for q in range(n): qc.h(q)
    return qc.measure_all() if measure else qc
g = grover()
r = Simulator(seed=7).run(g, shots=1024)
out["grover"] = {"counts": dict(r.counts), "shots": r.num_shots}
style = dict(background="none", wire="#4a5a73", classical_wire="#4a5a73", gate_fill="#14213a", gate_stroke="#5b8cff",
             text="#e6edf7", control="#5b8cff", barrier="#4a5a73", measure_fill="#2b1f14", channel_fill="#2b1f14",
             channel_stroke="#d98a4a")
draw_svg_circuit(grover(measure=False), style=style).to_file("grover.svg")  # the gates, without the measurement rows
print("grover", sorted(r.counts.items(), key=lambda kv: -kv[1])[:3])

# 2. GHZ on 4 qubits: ideal against depolarizing noise
ghz = QuantumCircuit(name="ghz").h(0).cx(0, 1).cx(1, 2).cx(2, 3).measure_all()
ideal = Simulator(seed=7).run(ghz, shots=4096)
noisy = DensityMatrixSimulator(seed=7).run(depolarizing_model(0.01, 0.05).apply(ghz), shots=4096)
out["ghz"] = {"ideal": dict(ideal.counts), "noisy": dict(noisy.counts) if noisy else None, "shots": 4096}
print("ghz ideal", dict(ideal.counts)); print("ghz noisy", dict(sorted(noisy.counts.items(), key=lambda kv: -kv[1])[:6]) if noisy else None)

# 3. Max-Cut on an 8-node graph with the native Ising solver, checked by brute force
edges = [(0,1),(0,2),(0,7),(1,2),(1,3),(2,4),(3,4),(3,5),(4,6),(5,6),(5,7),(6,7)]
n = 8
J = np.zeros((n, n))
for a, b in edges: J[a, b] = J[b, a] = 1.0   # minimize sum J s_a s_b over edges = maximize the cut
from quspect.optimization import compile_hardware_ising
prob = IsingProblem(tuple(f"s{i}" for i in range(n)), np.zeros(n), J)
res = NativeIsingSolver(seed=7, num_reads=32, sweeps=1000).solve(compile_hardware_ising(prob))
spins = [int(v) for v in np.asarray(res.best_sample).ravel()[:n]]
cut = sum(spins[a] != spins[b] for a, b in edges)
print("solver best", spins, "objective", res.best_objective_value, "cut", cut)
out["maxcut"] = {"edges": edges, "n": n, "spins": spins, "cut": cut}
json.dump(out, open("data.json", "w")); 
best = max(itertools.product([-1, 1], repeat=n), key=lambda s: sum(s[a] != s[b] for a, b in edges))
bf = sum(best[a] != best[b] for a, b in edges)
print("brute force best cut", bf)
out["maxcut"]["optimum"] = bf
json.dump(out, open("data.json", "w"))
