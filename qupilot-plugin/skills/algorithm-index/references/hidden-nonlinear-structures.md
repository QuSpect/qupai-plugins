---
name: "Hidden Nonlinear Structures"
slug: "hidden-nonlinear-structures"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "求解隐藏的非线性结构(如隐藏多项式),对某些情形超多项式加速。"
quspect: "sandbox"
aliases: ["隐藏非线性结构", "非线性隐结构"]
related: ["non-abelian-hidden-subgroup"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Hidden Nonlinear Structures

> 求解隐藏的非线性结构(如隐藏多项式),对某些情形超多项式加速。

Any Abelian group *G* can be visualized as a lattice. A subgroup *H* of *G* is a sublattice, and the cosets of *H* are all the shifts of that sublattice. The Abelian hidden subgroup problem is normally solved by obtaining superposition over a random coset of the Hidden subgroup, and then taking the Fourier transform so as to sample from the dual lattice. Rather than generalizing to non-Abelian groups (see non-Abelian hidden subgroup), one can instead generalize to the problem of identifying hidden subsets other than lattices. As shown by Childs *et al.* [23] this problem is efficiently solvable on quantum computers for certain subsets defined by polynomials, such as spheres. Decker *et al.* showed how to efficiently solve some related problems in [31, 212].

## References cited by this entry

- [23] A. M. Childs, L. J. Schulman, and U. V. Vazirani Quantum algorithms for hidden nonlinear structures. In *Proceedings of the 48th IEEE Symposium on Foundations of Computer Science*, pages 395-404, 2007. — arXiv:0705.2784
- [31] Thomas Decker, Jan Draisma, and Pawel Wocjan Quantum algorithm for identifying hidden polynomials. *Quantum Information and Computation*, 9(3):215-230, 2009. — arXiv:0706.1219
- [212] Thomas Decker, Peter Høyer, Gabor Ivanyos, and Miklos Santha Polynomial time quantum algorithms for certain bivariate hidden polynomial problems *arXiv:1305.1543* — arXiv:1305.1543
