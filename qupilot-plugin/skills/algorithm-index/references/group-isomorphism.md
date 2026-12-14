---
name: "Group Isomorphism"
slug: "group-isomorphism"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "判定两个群是否同构,某些群类上超多项式加速。"
quspect: "sandbox"
aliases: ["群同构", "群同构判定", "group isomorphism"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Group Isomorphism

> 判定两个群是否同构,某些群类上超多项式加速。

Let *G* be a finite group. To every element of *G* is assigned an arbitrary label (bit string). Given an ordered pair of labels of group elements, the group oracle returns the label of their product. Given access to the group oracles for two groups *G* and *G'*, and a list of generators for each group, we must decide whether *G* and *G'* are isomorphic. For Abelian groups, we can solve this problem using poly(log |*G*|, log |*G'*|) queries to the oracle by applying the quantum algorithm of [127], which decomposes any Abelian group into a canonical direct product of cyclic groups. The quantum algorithm of [128] solves the group isomorphism problem using poly(log |*G*|, log |*G'*|) queries for a certain class of non-Abelian groups. Specifically, a group *G* is in this class if *G* has a normal Abelian subgroup *A* and an element *y* of order coprime to |*A*| such that G = *A*, *y*. Zatloukal has recently given an exponential quantum speedup for some instances of a problem closely related to group isomorphism, namely testing equivalence of group extensions [202].

## References cited by this entry

- [127] Kevin K. H. Cheung and Michele Mosca Decomposing finite Abelian groups. *Quantum Information and Computation* 1(2):26-32, 2001. — arXiv:cs/0101004
- [128] François Le Gall An efficient quantum algorithm for some instances of the group isomorphism problem. In *Proceedings of STACS 2010*. — arXiv:1001.0608
- [202] Kevin C. Zatloukal Classical and quantum algorithms for testing equivalence of group extensions. *arXiv:1305.1327*, 2013. — arXiv:1305.1327
