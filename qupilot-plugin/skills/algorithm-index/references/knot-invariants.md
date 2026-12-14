---
name: "Knot Invariants"
slug: "knot-invariants"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "逼近 Jones 多项式等纽结不变量,是 BQP 完全问题;拓扑量子计算的代表。"
quspect: "sandbox"
aliases: ["纽结不变量", "Jones多项式", "拓扑不变量", "琼斯多项式"]
related: ["machine-learning", "partition-functions"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Knot Invariants

> 逼近 Jones 多项式等纽结不变量,是 BQP 完全问题;拓扑量子计算的代表。

As shown by
Freedman [42,
41], *et al.*, finding a certain additive approximation to the Jones polynomial of the plat closure of a braid at $ e^{i 2 \pi/5} $ is a BQP-complete problem. This result was reformulated and extended to $ e^{i 2 \pi/k} $ for arbitrary *k* by Aharonov *et al.* [4,2]. Wocjan and Yard further generalized this, obtaining a quantum algorithm to estimate the HOMFLY polynomial [93], of which the Jones polynomial is a special case. Recent work has yielded quantum algorithms for estimating other topological invariants including Betti numbers [510] and Khovanov Homology [511]. (See also topological data analysis under machine learning.) Aharonov *et al.* showed that, for planar graphs, quantum computers can in polynomial time estimate a certain additive approximation to the Tutte polynomial [3], which is an object that includes Jones polynomials as a special case. It is not fully understood for what range of parameters the approximation obtained in [3] is BQP-hard. (See also partition functions.) Polynomial-time quantum algorithms have also been discovered for additively approximating link invariants arising from quantum doubles of finite groups [174]. (This problem is not known to be BQP-hard.) As shown in [83], the problem of finding a certain additive approximation to the Jones polynomial of the *trace* closure of a braid at $ e^{i 2 \pi/5} $ is
DQC1-complete.

## References cited by this entry

- [2] Dorit Aharonov and Itai Arad The BQP-hardness of approximating the Jones polynomial. *New Journal of Physics* 13:035019, 2011. — arXiv:quant-ph/0605181
- [3] Dorit Aharonov, Itai Arad, Elad Eban, and Zeph Landau Polynomial quantum algorithms for additive approximations of the Potts model and other points of the Tutte plane. * arXiv:quant-ph/0702008*, 2007. — arXiv:quant-ph/0702008
- [4] Dorit Aharonov, Vaughan Jones, and Zeph Landau A polynomial quantum algorithm for approximating the Jones polynomial. In *Proceedings of the 38th ACM Symposium on Theory of Computing*, 2006. — arXiv:quant-ph/0511096
- [41] Michael Freedman, Alexei Kitaev, and Zhenghan Wang Simulation of topological field theories by quantum computers. *Communications in Mathematical Physics*, 227:587-603, 2002.
- [42] Michael Freedman, Michael Larsen, and Zhenghan Wang A modular functor which is universal for quantum computation. *Comm. Math. Phys.* 227(3):605-622, 2002. — arXiv:quant-ph/0001108
- [83] Peter W. Shor and Stephen P. Jordan Estimating Jones polynomials is a complete problem for one clean qubit. *Quantum Information and Computation*, 8(8/9):681-714, 2008. — arXiv:0707.2831
- [93] Pawel Wocjan and Jon Yard The Jones polynomial: quantum algorithms and applications in quantum complexity theory. *Quantum Information and Computation 8(1/2):147-180, 2008.* — arXiv:quant-ph/0603069
- [174] Hari Krovi and Alexander Russell Quantum Fourier transforms and the complexity of link invariants for quantum doubles of finite groups. *Commun. Math. Phys.* 334, 743-777, 2015 — arXiv:1210.1550
- [510] Chris Cade and P. Marcos Crichigno Complexity of Supersymmetric Systems and the Cohomology Problem *Quantum*, 8:1325, 2024. — arXiv:2107.00011
- [511] Alexander Schmidhuber, Michele Reilly, Paolo Zanardi, Seth Lloyd, and Aaron Lauda A quantum algorithm for Khovanov homology *arXiv:2501.12378*, 2025. — arXiv:2501.12378
