---
name: "Quantum Dynamic Programming for path-in-the-hypercube"
slug: "quantum-dynamic-programming-for-path-in-the-hypercube"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial"
summary: "超立方体上路径的量子动态规划,对旅行商等 NP 难问题的暴力有多项式加速。"
quspect: "large"
aliases: ["量子动态规划", "超立方体路径", "动态规划加速", "TSP相关"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Quantum Dynamic Programming for path-in-the-hypercube

> 超立方体上路径的量子动态规划,对旅行商等 NP 难问题的暴力有多项式加速。

In [409] the authors introduce a problem called path-in-the-hypercube. In this problem, one given a subgraph of the hypercube and asked whether there is a path along this subgraph that starts from the all zeros vertex, ends at the all ones vertex, and makes only Hamming weight increasing moves. (The vertices of the hypercube graph correspond to bit strings of length *n* and the hypercube graph joins vertices of Hamming distance one.) Many NP-complete problems for which the best classical algorithm is dynamic programming can be modeled as instances of path-in-the-hypercube. By combining Grover search with dynamic programming methods, a quantum algorithm can solve path-in-the-hypercube in time $ O^*(1.817^n) $, where the notation $ O^* $ indicates that polynomial factors are being omitted. The fastest known classical algorithm for this problem runs in time $ O^*(2^n) $. Using this primitive quantum algorithms can be constructed that solve vertex ordering problems in $ O^*(1.817^n) $ vs. $ O^* (2^n) $ classically, graph bandwidth in $ O^*(2.946^n) $ vs. $ O^*(4.383^n) $ classically, traveling salesman and feedback arc set in $ O^*(1.729^n) $ vs. $ O^*(2^n) $ classically, and minimum set cover in $ O( \mathrm{poly}(m,n) 1.728^n ) $ vs. $ O(nm2^n) $ classically.

## References cited by this entry

- [409] A. Ambainis, K. Balodis, J. Iraids, M. Kokainis, K. Prusis, and J. Vihrovs Quantum speedups for exponential-time dynamic programming algorithms *Proceedings of the 30th Annual ACM-SIAM Symposium on Discrete Algorithms (SODA 19)*, pg. 1783-1793, 2019. — arXiv:1807.05209
