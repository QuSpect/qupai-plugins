---
name: "Bernstein-Vazirani"
slug: "bernstein-vazirani"
category: "Oracular Algorithms"
speedup: "Polynomial Directly, Superpolynomial Recursively"
summary: "一次 oracle 查询确定隐藏比特串 s(经典要 n 次);量子并行的经典教学例。"
quspect: "full"
aliases: ["BV", "BV算法", "Bernstein-Vazirani", "隐藏比特串", "隐藏字符串"]
implementations:
  - "Classiq https://short.classiq.io/bernstein_vazirani"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/bernstein_vazirani.py"
  - "PennyLane https://pennylane.ai/qml/demos/tutorial_qutrits_bernstein_vazirani"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Bernstein-Vazirani

> 一次 oracle 查询确定隐藏比特串 s(经典要 n 次);量子并行的经典教学例。

We are given an oracle whose input is *n* bits and whose output is one bit. Given input $ x \in \{0,1\}^n $, the output is $ x \odot h $, where *h* is the "hidden" string of *n* bits, and $ \odot $ denotes the bitwise inner product modulo 2. The task is to find *h*. On a classical computer this requires *n* queries. As shown by Bernstein and Vazirani [11], this can be achieved on a quantum computer using a single query. Furthermore, one can construct recursive versions of this problem, called recursive Fourier sampling, such that quantum computers require exponentially fewer queries than classical computers [11]. See [256, 257] for related work on the ubiquity of quantum speedups from generic quantum circuits and [258, 270] for related work on a quantum query speedup for detecting correlations between the an oracle function and the
Fourier transform of another.

## 在本产品中搭建(本地可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [11] Ethan Bernstein and Umesh Vazirani Quantum complexity theory. In *Proceedings of the 25th ACM Symposium on the Theory of Computing*, pages 11-20, 1993.
- [256] Sean Hallgren and Aram Harrow Superpolynomial speedups based on almost any quantum circuit *Proceedings of ICALP 2008*, pg. 782-795. — arXiv:0805.0007
- [257] Fernando G.S.L. Brandao and Michal Horodecki Exponential quantum speed-ups are generic *Quantum Information and Computation*, Vol. 13, Pg. 0901, 2013 — arXiv:1010.3654
- [258] Scott Aaronson and Andris Ambainis Forrelation: A problem that optimally separates quantum from classical computing. *arXiv:1411.5729*, 2014. — arXiv:1411.5729
- [270] Scott Aaronson, Shalev Ben-David, and Robin Kothari Separations in query complexity using cheat sheets *arXiv:1511.01937*, 2015. — arXiv:1511.01937
