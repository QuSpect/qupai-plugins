---
name: "Group Order and Membership"
slug: "group-order-and-membership"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "黑箱群的阶计算与成员判定,超多项式加速。"
quspect: "sandbox"
aliases: ["群阶", "群成员判定", "黑箱群", "group order"]
related: ["group-isomorphism"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Group Order and Membership

> 黑箱群的阶计算与成员判定,超多项式加速。

Suppose a finite group *G* is given oracularly in the following way. To every element in *G*, one assigns a corresponding label. Given an ordered pair of labels of group elements, the oracle returns the label of their product. There are several classically hard problems regarding such groups. One is to find the group's order, given the labels of a set of generators. Another task is, given a bitstring, to decide whether it corresponds to a group element. The constructive version of this membership problem requires, in the yes case, a decomposition of the given element as a product of group generators. Classically, these problems cannot be solved using polylog(|*G*|) queries even if *G* is Abelian. For Abelian groups, quantum computers can solve these problems using polylog(|*G*|) queries by reduction to the Abelian hidden subgroup problem, as shown by Mosca [74]. Furthermore, as shown by Watrous [91], quantum computers can solve these problems using polylog(|*G*|) queries for any solvable group. For groups given as matrices over a finite field rather than oracularly, the order finding and constructive membership problems can be solved in polynomial time by using the quantum algorithms for discrete log and factoring [124]. See also group isomorphism.

## References cited by this entry

- [74] Michele Mosca *Quantum Computer Algorithms*. PhD thesis, University of Oxford, 1999.
- [91] John Watrous Quantum algorithms for solvable groups. In *Proceedings of the 33rd ACM Symposium on Theory of Computing*, pages 60-67, 2001. — arXiv:quant-ph/0011023
- [124] Laszlo Babai, Robert Beals, and Akos Seress Polynomial-time theory of matrix groups. In *Proceedings of STOC 2009*, pg. 55-64.
