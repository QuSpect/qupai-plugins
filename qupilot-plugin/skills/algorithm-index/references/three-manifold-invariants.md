---
name: "Three-manifold Invariants"
slug: "three-manifold-invariants"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "逼近三维流形的拓扑不变量(如 Turaev-Viro),BQP 完全;拓扑量子计算相关。"
quspect: "large"
aliases: ["三流形不变量", "拓扑不变量", "三维流形", "Turaev-Viro"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Three-manifold Invariants

> 逼近三维流形的拓扑不变量(如 Turaev-Viro),BQP 完全;拓扑量子计算相关。

The Turaev-Viro invariant is a function that takes three-dimensional manifolds as input and produces a real number as output. Homeomorphic manifolds yield the same number. Given a three-manifold specified by a Heegaard splitting, a quantum computer can efficiently find a certain additive approximation to its Turaev-Viro invariant, and this approximation is BQP-complete [129]. Earlier, in [114], a polynomial-time quantum algorithm was given to additively approximate the Witten-Reshitikhin-Turaev (WRT) invariant of a manifold given by a surgery presentation. Squaring the WRT invariant yields the Turaev-Viro invariant. However, it is unknown whether the approximation achieved in [114] is BQP-complete. A suggestion of a possible link between quantum computation and three-manifold invariants was also given in [115].

## References cited by this entry

- [114] Silvano Garnerone, Annalisa Marzuoli, and Mario Rasetti Efficient quantum processing of 3-manifold topological invariants. *Advances in Theoretical and Mathematical Physics*, 13(6):1601-1652, 2009. — arXiv:quant-ph/0703037
- [115] Louis H. Kauffman and Samuel J. Lomonaco Jr. q-deformed spin networks, knot polynomials and anyonic topological quantum computation. *Journal of Knot Theory*, Vol. 16, No. 3, pg. 267-332, 2007. — arXiv:quant-ph/0606114
- [129] Gorjan Alagic, Stephen Jordan, Robert Koenig, and Ben Reichardt Approximating Turaev-Viro 3-manifold invariants is universal for quantum computation. *Physical Review A* 82, 040302(R), 2010. — arXiv:1003.0923
