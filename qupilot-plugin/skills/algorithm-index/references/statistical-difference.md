---
name: "Statistical Difference"
slug: "statistical-difference"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "估计两分布的统计差异,量子有多项式加速。"
quspect: "sandbox"
aliases: ["统计差异", "分布距离", "统计距离估计"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Statistical Difference

> 估计两分布的统计差异,量子有多项式加速。

Suppose we are given two black boxes *A* and *B* whose domain is the integers 1 through *T* and whose range is the integers 1 through *N*. By choosing uniformly at random among allowed inputs we obtain a probability distribution over the possible outputs. We wish to approximate to constant precision the L1 distance between the probability distributions determined by *A* and *B*. Classically the number of necessary queries scales essentially linearly with *N*. As shown in [117], a quantum computer can achieve this using $ O(\sqrt{N}) $ queries. Approximate uniformity and orthogonality of probability distributions can also be decided on a quantum computer using $ O(N^{1/3}) $ queries. The main tool is the quantum counting algorithm of [16]. A further improved quantum algorithm for this task is obtained in [265].

## References cited by this entry

- [16] G. Brassard, P. Høyer, and A. Tapp Quantum counting. *arXiv:quant-ph/9805082*, 1998. — arXiv:quant-ph/9805082
- [117] Sergey Bravyi, Aram Harrow, and Avinatan Hassidim Quantum algorithms for testing properties of distributions. *IEEE Transactions on Information Theory* 57(6):3971-3981, 2011. — arXiv:0907.3920
- [265] Ashley Montanaro Quantum speedup of Monte Carlo methods *arXiv:1504.06987*, 2015. — arXiv:1504.06987
