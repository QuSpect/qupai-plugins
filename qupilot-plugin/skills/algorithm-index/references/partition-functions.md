---
name: "Partition Functions"
slug: "partition-functions"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "逼近 Potts 模型等的配分函数,超多项式加速;与统计物理和图论相连。"
quspect: "sandbox"
aliases: ["配分函数", "Potts模型", "统计物理配分函数"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Partition Functions

> 逼近 Potts 模型等的配分函数,超多项式加速;与统计物理和图论相连。

For a classical system with a finite set of states *S* the partition function is $ Z = \sum_{s \in S} e^{-E(s)/kT} $, where *T* is the temperature and *k* is Boltzmann's constant. Essentially every thermodynamic quantity can be calculated by taking an appropriate partial derivative of the partition function. The partition function of the Potts model is a special case of the Tutte polynomial. A quantum algorithm for approximating the Tutte polynomial is given in [3]. Some connections between these approaches are discussed in [67]. Additional algorithms for estimating partition functions on quantum computers are given in [112,113,45,47]. A BQP-completeness result (where the "energies" are allowed to be complex) is also given in [113]. A method for approximating partition functions by simulating thermalization processes is given in [121]. Polynomial speedups for the approximation of certain general classes partition functions are given in [122,471]. A method based on quantum walks, achieving polynomial speedup for evaluating partition functions is given in [265].

## References cited by this entry

- [3] Dorit Aharonov, Itai Arad, Elad Eban, and Zeph Landau Polynomial quantum algorithms for additive approximations of the Potts model and other points of the Tutte plane. * arXiv:quant-ph/0702008*, 2007. — arXiv:quant-ph/0702008
- [45] Joseph Geraci A new connection between quantum circuits, graphs and the Ising partition function *Quantum Information Processing*, 7(5):227-242, 2008. — arXiv:0801.4833
- [47] Joseph Geraci and Daniel A. Lidar On the exact evaluation of certain instances of the Potts partition function by quantum computers. *Comm. Math. Phys.* Vol. 279, pg. 735, 2008. — arXiv:quant-ph/0703023
- [67] Daniel A. Lidar On the quantum computational complexity of the Ising spin glass partition function and of knot invariants. *New Journal of Physics* Vol. 6, pg. 167, 2004. — arXiv:quant-ph/0309064
- [112] Itai Arad and Zeph Landau Quantum computation and the evaluation of tensor networks. *SIAM Journal on Computing*, 39(7):3089-3121, 2010. — arXiv:0805.0040
- [113] M. Van den Nest, W. Dür, R. Raussendorf, and H. J. Briegel Quantum algorithms for spin models and simulable gate sets for quantum computation. *Physical Review A*, 80:052334, 2009. — arXiv:0805.1214
- [121] David Poulin and Pawel Wocjan Sampling from the thermal quantum Gibbs state and evaluating partition functions with a quantum computer. *Physical Review Letters* 103:220502, 2009. — arXiv:0905.2199
- [122] Pawel Wocjan, Chen-Fu Chiang, Anura Abeyesinghe, and Daniel Nagaj Quantum speed-up for approximating partition functions. *Physical Review A* 80:022340, 2009. — arXiv:0811.0596
- [265] Ashley Montanaro Quantum speedup of Monte Carlo methods *arXiv:1504.06987*, 2015. — arXiv:1504.06987
- [471] Arjan Cornelissen and Yassine Hamoudi A sublinear-time quantum algorithm for approximating partition functions *Proceedings of SODA23*, 1245-1264, 2023. — arXiv:2207.08643
