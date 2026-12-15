---
name: "Polynomial Quantum Speedups for Constraint Satisfaction Problems"
slug: "polynomial-quantum-speedups-for-constraint-satisfaction-problems"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial"
summary: "约束满足问题(CSP/SAT)的多项式量子加速,常基于 Grover 与回溯。"
quspect: "tool"
aliases: ["约束满足", "CSP", "SAT加速", "约束满足问题"]
implementations:
  - "Classiq https://short.classiq.io/grover"
  - "PennyLane https://pennylane.ai/qml/demos/tutorial_QUBO"
  - "Qrisp (Quantum Backtracking) https://qrisp.eu/reference/Algorithms/QuantumBacktrackingTree.html"
related: ["adiabatic-algorithms"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Polynomial Quantum Speedups for Constraint Satisfaction Problems

> 约束满足问题(CSP/SAT)的多项式量子加速,常基于 Grover 与回溯。

Constraint satisfaction problems, many of which are NP-hard, are ubiquitous in computer science, a canonical example being 3-SAT. If one wishes to satisfy as many constraints as possible rather than all of them, these become combinatorial optimization problems. (See also adiabatic algorithms.) The brute force solution to constraint satisfaction problems can be quadratically sped up using Grover's algorithm. However, most constraint satisfaction problems are solvable by classical algorithms that (although still exponential-time) run more than quadratically faster than brute force checking of all possible solutions. Nevertheless, a polynomial quantum speedup over the fastest known classical algorithm for 3-SAT is given in [133], and polynomial quantum speedups for some other constraint satisfaction problems are given in [134,298,493,492]. In [423] a quadratic quantum speedup for approximate solutions to homogeneous QUBO/Ising problems is obtained by building upon the quantum algorithm for semidefinite programming. A commonly used classical algorithm for constraint satisfaction is backtracking, and for some problems this algorithm is the fastest known. A general quantum speedup for backtracking algorithms is given in [264] and further improved in [422].

## References cited by this entry

- [133] Andris Ambainis Quantum Search Algorithms. *SIGACT News*, 35 (2):22-35, 2004. — arXiv:quant-ph/0504012
- [134] Nicolas J. Cerf, Lov K. Grover, and Colin P. Williams Nested quantum search and NP-hard problems. *Applicable Algebra in Engineering, Communication and Computing*, 10 (4-5):311-338, 2000.
- [264] Ashley Montanaro Quantum walk speedup of backtracking algorithms *arXiv:1509.02374*, 2015. — arXiv:1509.02374
- [298] Salvatore Mandra, Gian Giacomo Guerreschi, and Alan Aspuru-Guzik Faster than classical quantum algorithm for dense formulas of exact satisfiability and occupation problems *arXiv:1512.00859*, 2015. — arXiv:1512.00859
- [422] Andris Ambainis and Martins Kokainis Quantum algorithm for tree size estimation, with applications to backtracking and 2-player games *Proceedings of STOC 2017*, pg. 989-1002 — arXiv:1704.06774
- [423] Fernando G.S L. Brandão, Richard Kueng, Daniel Stilck França Faster quantum and classical SDP approximations for quadratic binary optimization *arXiv:1909.04613* — arXiv:1909.04613
- [492] Alexander M. Dalzell, Nicola Pancotti, Earl T. Campbell, and Fernando G.S.L. Brandão Mind the gap: Achieving a super-Grover quantum speedup by jumping to the end *Proceedings of STOC23*, 1131 - 1144, 2023. — arXiv:2212.01513
- [493] M. B. Hastings A short path quantum algorithm for exact optimization *Quantum*, 2:78, 2018. — arXiv:1802.10124
