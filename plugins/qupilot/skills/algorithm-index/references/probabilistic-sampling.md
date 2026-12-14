---
name: "Probabilistic Sampling"
slug: "probabilistic-sampling"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "量子采样问题(玻色采样等),经典难以模拟——\"量子优越性\"的理论支柱。"
quspect: "tool"
aliases: ["概率采样", "量子采样", "采样优势", "量子霸权采样", "boson sampling"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Probabilistic Sampling

> 量子采样问题(玻色采样等),经典难以模拟——"量子优越性"的理论支柱。

Although most computational problems are formulated either as decision problems or search problems, one can also consider the complexity of sampling from a given distribution of bit strings. In [474,473], it was shown that quantum computers can efficiently sample from certain distributions that cannot be exactly sampled from by any efficient classical randomized algorithm unless the Polynomial Hierarchy collapses to the third level. Sampling problems of this type have subsequently been used in experiments demonstrating the ability of present-day quantum computers to perform tasks that are beyond the reach of classical supercomputers. This is sometimes referred to as "quantum supremacy". Some quantum algorithms achieving polynomial speedup for sampling problems with known practical applications have also been devised [475].

## References cited by this entry

- [473] Scott Aaronson and Alex Arkhipov The computational complexity of linear optics *Proceedings of STOC11*, 333-342, 2011. — arXiv:1011.3245
- [474] Dan Shepherd and Michael J. Bremner Temporally unstructured quantum computation *Proceedings of the Royal Society A*, 465(2105):1413-1439, 2009. — arXiv:0809.0847
- [475] Andrew M. Childs, Tongyang Li, Jin-Peng Liu, Chunhao Wang, Ruizhe Zhang Quantum algorithms for sampling log-concave distributions and estimating normalizing constants *Advances in Neural Information Processing Systems (NeurIPS)*, 35:23205-23217, 2022. — arXiv:2210.06539
