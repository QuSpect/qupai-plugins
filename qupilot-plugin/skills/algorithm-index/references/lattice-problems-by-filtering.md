---
name: "Lattice Problems by Filtering"
slug: "lattice-problems-by-filtering"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Exponential"
summary: "用滤波技术改进格上最短向量与最近向量问题之间的量子归约,对某些没有已知经典多项式算法的格问题给出多项式时间量子算法(Chen-Liu-Zhandry);适用的参数区间不破解主要后量子密码候选方案。"
quspect: "large"
aliases: ["格问题", "最短向量", "SVP", "格密码", "后量子密码相关"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Lattice Problems by Filtering

> 用滤波技术改进格上最短向量与最近向量问题之间的量子归约,对某些没有已知经典多项式算法的格问题给出多项式时间量子算法(Chen-Liu-Zhandry);适用的参数区间不破解主要后量子密码候选方案。

We are given a set of basis vectors in $ \mathbb{Z}^n $ and we consider the lattice $ \mathcal{L} $ defined by all integer linear combinations of these basis vectors. In general, finding the shortest nonzero vector in $ \mathcal{L} $ is an NP-hard problem. Given a target point $ \mathbf{x} \in \mathbb{Z}^n $, finding the nearest element of $ \mathcal{L} $ is also NP-hard. There are various problems of finding approximately optimal solutions, or finding solutions given certain promises on the $\mathcal{L}$ that are not known to be NP-hard yet lack known polynomial time classical solutions. Such problems, versions of which underlie many post-quantum cryptosystems, provide very important targets for quantum algorithms research. In [498], Chen, Liu, and Zhandry obtained polynomial time quantum algorithms for some lattice problems that do not have known polynomial-time classical solutions. These quantum algorithms apply in a parameter regime that does not break the any of the main candidate post-quantum cryptosystems. A key ingredient in these algorithms is the observation from [78, 5]. that the quantum Fourier transform allows efficient reductions in both directions between shortest vector problems on a lattice and nearest vector problems on the dual lattice. In [498], the authors add also a new ingredient, which is a filtering technique that uses quantum measurements in nontrivial bases to improve the parameters of these reductions in such a way as to achieve quantum advantage.

## References cited by this entry

- [5] Dorit Aharonov and Amnon Ta-Shma Adiabatic quantum state generation and statistical zero knowledge. In *Proceedings of the 35th ACM Symposium on Theory of Computing*, 2003. — arXiv:quant-ph/0301023
- [78] Oded Regev Quantum computation and lattice problems. In *Proceedings of the 43rd Symposium on Foundations of Computer Science*, 2002. — arXiv:cs/0304005
- [498] Yilei Chen, Qipeng Liu, and Mark Zhandry Quantum algorithms for variants of average-case lattice problems via filtering *Proceedings of EUROCRYPT22*, 372 - 401, 2022. — arXiv:2108.11015
