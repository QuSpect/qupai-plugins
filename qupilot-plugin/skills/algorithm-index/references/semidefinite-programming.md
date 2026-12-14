---
name: "Semidefinite Programming"
slug: "semidefinite-programming"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial (with some exceptions)"
summary: "半定规划求解,量子对经典有多项式加速(部分参数下有例外)。"
quspect: "large"
aliases: ["半定规划", "SDP", "凸优化", "半正定规划"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Semidefinite Programming

> 半定规划求解,量子对经典有多项式加速(部分参数下有例外)。

Given a list of *m* + 1 Hermitian $n \times n $ matrices $C, A_1, A_2, \ldots, A_m$ and *m* numbers $b_1, \ldots, b_m $, the problem of semidefinite programming is to find the positive semidefinite $ n \times n $ matrix *X* that maximizes tr(*CX*) subject to the constraints $ \mathrm{tr} (A_j X) \leq b_j $ for $ j = 1,2,\ldots, m $. Semidefinite programming has many applications in operations research, combinatorial optimization, and quantum information, and it includes linear programming as a special case. Introduced in [313], and subsequently improved in [383, 425], quantum algorithms are now known that can approximately solve semidefinite programs to within $ \pm \epsilon $ in time $ O (\sqrt{m} \log m \cdot \mathrm{poly}(\log n, r, \epsilon^{-1})) $, where *r* is the rank of the semidefinite program. This constitutes a quadratic speedup over the fastest classical algorithms when *r* is small compared to *n*. The quantum algorithm is based on amplitude amplification and quantum Gibbs sampling [121, 307]. In a model in which input is provided in the form of quantum states the quantum algorithm for semidefinite programming can achieve superpolynomial speedup, as discussed in [383], although recent dequantization results [421] delineate limitations on the context in which superpolynomial quantum speedup for semidefinite programs is possible.

## References cited by this entry

- [121] David Poulin and Pawel Wocjan Sampling from the thermal quantum Gibbs state and evaluating partition functions with a quantum computer. *Physical Review Letters* 103:220502, 2009. — arXiv:0905.2199
- [307] Anirban Naryan Chowdhury and Rolando D. Somma Quantum algorithms for Gibbs sampling and hitting-time estimation *arXiv:1603.02940*, 2016. — arXiv:1603.02940
- [313] Fernando G.S.L. Brandao and Krysta Svore Quantum speed-ups for semidefinite programming *arXiv:1609.05537*, 2016. — arXiv:1609.05537
- [383] F.G.S.L. Brandão, A. Kalev, T. Li, C. Y.-Y. Lin, K. M. Svore, and X. Wu Quantum SDP Solvers: Large Speed-ups, Optimality, and Applications to Quantum Learning *Proceedings of ICALP 2019* — arXiv:1710.02581
- [421] Nai-Hui Chia, Andráas Gilyén, Tongyang Li, Han-Hsuan Lin, Ewin Tang, and Chunhao Wang Sampling-based sublinear low-rank matrix arithmetic framework for dequantizing quantum machine learning *Proceedings of STOC 2020*, pg. 387-400 — arXiv:1910.06151
- [425] Joran van Apeldoorn, András Gilyén, Sander Gribling, and Ronald de Wolf Quantum SDP-Solvers: Better upper and lower bounds *Quantum* 4:230, 2020. — arXiv:1705.01843
