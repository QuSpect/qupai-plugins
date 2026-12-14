---
name: "Approximating Nash Equilibria"
slug: "approximating-nash-equilibria"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial"
summary: "逼近零和博弈的纳什均衡,量子对经典有多项式加速。"
quspect: "large"
aliases: ["纳什均衡", "博弈均衡", "Nash equilibrium", "零和博弈"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Approximating Nash Equilibria

> 逼近零和博弈的纳什均衡,量子对经典有多项式加速。

Given oracle access to an $ m \times n $ payoff matrix of a zero-sum game, we wish to compute an $\epsilon$-approximate Nash equilibrium. Classically, the best algorithm for this has runtime $ \widetilde{O}((m+n) \epsilon^{-2}) $. The quantum algorithm of [485], improving on the prior result of [486] achieves this in runtime $ \widetilde{O}( \sqrt{m+n} \epsilon^{-2.5} + \epsilon^{-3}) $ by making a connection between Nash equilibria and Gibbs sampling.

## References cited by this entry

- [485] Adam Bouland, Yosheb Getachew, Yujia Jin, Aaron Sidford, and Kevin Tian Quantum Speedups for zero-sum games via improved dynamic Gibbs sampling *Proceedings of ICML23*, 2023. — arXiv:2301.03763
- [486] Joran van Apeldoorn and András Gilyén Quantum algorithms for zero-sum games *arXiv:1904.03180*, 2019. — arXiv:1904.03180
