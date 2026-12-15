---
name: "Convex Optimization"
slug: "convex-optimization"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial"
summary: "一般凸优化,量子对经典查询复杂度有多项式加速。"
quspect: "large"
aliases: ["凸优化", "凸规划", "convex optimization"]
related: ["gradient-estimation-and-learning-polynomials", "semidefinite-programming"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Convex Optimization

> 一般凸优化,量子对经典查询复杂度有多项式加速。

Remarkably general results in [418,419,420] give quantum speedups for convex optimization and volume estimation of convex bodies, as well as query complexity lower bounds. Roughly speaking these results show that for convex optimization and volume estimation in *d* dimensions one gets a quadratic speedup in *d* just as was found earlier for the special case of minimizing quadratic forms. As shown in [130,146], quadratic forms and multilinear polynomials in *d* variables over a finite field may be extracted with a factor of *d* fewer quantum queries than are required classically. In [461] a quantum algorithm is given that achieves a polynomial speedup for linear programming. There are also quantum speedups for combinatorial optimization problems that, relative to the natural topology of the search space, lack local optima other than the global optimum. In particular, single query quantum algorithms for finding the minima of basins based on Hamming distance were given in [147,148,223]. Some no-go results on quantum speedup for general convex optimization in the presence of an oracle for gradients are given in [477]. A quadratic speedup for convex optimization problems arising in the context of linear regression is given in [497]. See also: Gradient Estimation and Semidefinite Programming.

## References cited by this entry

- [130] Martin Rötteler Quantum algorithms to solve the hidden shift problem for quadratics and for functions of large Gowers norm. In *Proceedings of MFCS 2009*, pg 663-674. — arXiv:0911.4724
- [146] Ashley Montanaro The quantum query complexity of learning multilinear polynomials. *Information Processing Letters*, 112(11):438-442, 2012. — arXiv:1105.3310
- [147] Tad Hogg Highly structured searches with quantum computers. *Physical Review Letters* 80: 2473, 1998.
- [148] Markus Hunziker and David A. Meyer Quantum algorithms for highly structured search problems. *Quantum Information Processing*, Vol. 1, No. 3, pg. 321-341, 2002.
- [223] David A. Meyer and James Pommersheim Single-query learning from abelian and non-abelian Hamming distance oracles *arXiv:0912.0583* — arXiv:0912.0583
- [418] Shouvanik Chakrabarti, Andrew M. Childs, Tongyang Li, and Xiaodi Wu Quantum algorithms and lower bounds for convex optimization *arXiv:1809.01731* — arXiv:1809.01731
- [419] S. Chakrabarti, A. M. Childs, S.-H. Hung, T. Li, C. Wang, and X. Wu Quantum algorithm for estimating volumes of convex bodies *arXiv:1908.03903* — arXiv:1908.03903
- [420] Joran van Apeldoorn, András Gilyén, Sander Gribling, and Ronald de Wolf Convex optimization using quantum oracles *arXiv:1809.00643* — arXiv:1809.00643
- [461] Simon Apers and Sander Gribling Quantum speedups for linear programming via interior point methods *arXiv:2311.03215*, 2023. — arXiv:2311.03215
- [477] Ankit Garg, Robin Kothari, Praneeth Netrapalli, and Suhail Sherif No quantum speedup over gradient descent for non-smooth convex optimization *arXiv:2010.01801*, 2020. — arXiv:2010.01801
- [497] Yanlin Chen and Ronald de Wolf Quantum algorithms and lower bounds for linear regression with norm constraints *arXiv:2110.13086*, 2021. — arXiv:2110.13086
