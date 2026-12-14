---
name: "Quantum Approximate Optimization"
slug: "quantum-approximate-optimization"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Superpolynomial"
summary: "QAOA,参数化线路交替施加问题哈密顿量与混合哈密顿量,近似求解组合优化。Superpolynomial 是上游分类:E3LIN2 上的优势已被经典算法超过,目前只有潜在优势的证据。"
quspect: "full"
aliases: ["QAOA", "近似优化", "组合优化", "变分优化", "MaxCut优化"]
implementations:
  - "Classiq https://short.classiq.io/qaoa"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/qaoa.py"
  - "PennyLane https://pennylane.ai/qml/demos/tutorial_qaoa_intro"
  - "Qrisp https://qrisp.eu/reference/Algorithms/qaoa/QAOA.html#qaoa"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Quantum Approximate Optimization

> QAOA,参数化线路交替施加问题哈密顿量与混合哈密顿量,近似求解组合优化。Superpolynomial 是上游分类:E3LIN2 上的优势已被经典算法超过,目前只有潜在优势的证据。

For many combinatorial optimization problems, finding the exact optimal solution is NP-complete. There are also hardness-of-approximation results proving that finding an approximation with sufficiently small error bound is NP-complete. For certain problems there is a gap between the best error bound achieved by a polynomial-time classical approximation algorithm and the error bound proven to be NP-hard. In this regime there is potential for exponential speedup by quantum computation. In [242] a new quantum algorithmic technique called the Quantum Approximate Optimization Algorithm (QAOA) was proposed for finding approximate solutions to combinatorial optimization problems. In [243] it was subsequently shown that QAOA solves a combinatorial optimization problem called Max E3LIN2 with a better approximation ratio than any polynomial-time classical algorithm known at the time. However, an efficient classical algorithm achieving an even better approximation ratio (in fact, the approximation ratio saturating the limit set by hardness-of-approximation) was subsequently discovered [260]. Presently, the power of QAOA relative to classical computing is an active area of research [300,301,302, 314,451,452,476]. Recent techniques have enabled the analysis of QAOA at relatively large depth, and provide some evidence to suggest potential quantum advantage [531, 532].

## 在本产品中搭建(本地可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [242] Edward Farhi, Jeffrey Goldstone, and Sam Gutmann A quantum approximate optimization algorithm *arXiv:1411.4028*, 2014. — arXiv:1411.4028
- [243] Edward Farhi, Jeffrey Goldstone, and Sam Gutmann A quantum approximate optimization algorithm applied to a bounded occurrence constraint problem *arXiv:1412.6062*, 2014. — arXiv:1412.6062
- [260] Boaz Barak, Ankur Moitra, Ryan O'Donnell, Prasad Raghavendra, Oded Regev, David Steurer, Luca Trevisan, Aravindan Vijayaraghavan, David Witmer, and John Wright Beating the random assignment on constraint satisfaction problems of bounded degree *arXiv:1505.03424*, 2015. — arXiv:1505.03424
- [300] Cedric Yen-Yu Lin and Yechao Zhu Performance of QAOA on typical instances of constraint satisfaction problems with bounded degree *arXiv:1601.01744*, 2016. — arXiv:1601.01744
- [301] Dave Wecker, Matthew B. Hastings, and Matthias Troyer Training a quantum optimizer *arXiv:1605.05370*, 2016. — arXiv:1605.05370
- [302] Edward Farhi and Aram W. Harrow Quantum supremacy through the quantum approximate optimization algorithm *arXiv:1602.07674*, 2016. — arXiv:1602.07674
- [314] Z-C Yang, A. Rahmani, A. Shabani, H. Neven, and C. Chamon Optimizing variational quantum algorithms using Pontryagins's minimum principle *arXiv:1607.06473*, 2016. — arXiv:1607.06473
- [451] R. Shaydulin, C. Li, S. Chakrabarti, M. DeCross, D. Herman, N. Kumar, J. Larson, D. Lykov, P. Minssen, Y. Sun, Y. Alexeev, J. M. Dreiling, J. P. Gaebler, T. M. Gatterman, J. A. Gerber, K. Gilmore, D. Gresh, N. Hewitt, C. V. Horst, S. Hu, J. Johansen, M. Matheny, T. Mengle, M. Mills, S. A. Moses, B. Neyenhuis, P. Siegfried, R. Yalovetzky, and M. Pistoia Evidence of scaling advantage for the quantum approximate optimization algorithm on a classically intractable problem *Science Advances* 10(22):eadm6761, 2024. — arXiv:2308.02342
- [452] Joao Basso, Edward Farhi, Kunal Marwaha, Benjamin Villalonga, and Leo Zhou The Quantum Approximate Optimization Algorithm at high depth for MaxCut on large-girth regular graphs and the Sherrington-Kirkpatrick model *Proceedings of TQC22* 7:1-7:21, 2022. — arXiv:2110.14206
- [476] Sami Boulebnane and Ashley Montanaro Solving boolean satisfiability problems with the quantum approximate optimization algorithm *arXiv:2208.06909*, 2022. — arXiv:2208.06909
- [531] Edward Farhi, Sam Gutmann, Daniel Ranard, and Benjamin Villalonga Lower bounding the MaxCut of high girth 3-regular graphs using the QAOA *arXiv:2503.12789*, 2023. — arXiv:2503.12789
- [532] Sami Boulebnane, Abid Khan, Minzhao Liu, Jeffrey Larson, Dylan Herman, Ruslan Shaydulin, and Marco Pistoia Evidence that the Quantum Approximate Optimization Algorithm Optimizes the Sherrington-Kirkpatrick Model Efficiently in the Average Case *arXiv:2505.07929*, 2023. — arXiv:2505.07929
