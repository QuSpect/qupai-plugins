---
name: "Searching"
slug: "searching"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "Grover 算法,无序 N 项搜索用 O(√N) 次 oracle 查询,对经典有平方加速。"
quspect: "full"
aliases: ["Grover", "Grover算法", "Grover搜索", "无序搜索", "数据库搜索", "量子搜索", "振幅放大", "振幅估计", "amplitude amplification", "amplitude estimation"]
implementations:
  - "Classiq https://short.classiq.io/quantum_counting"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/grover.py"
  - "PennyLane https://pennylane.ai/qml/demos/tutorial_grovers_algorithm"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/grover.py"
  - "Qrisp (Grover) https://qrisp.eu/reference/Algorithms/Grover.html"
  - "Qrisp (Quantum Counting) https://qrisp.eu/reference/Algorithms/quantum_counting.html"
  - "Qrisp (Amplitude Amplification) https://qrisp.eu/reference/Primitives/amplitude_amplification.html"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Searching

> Grover 算法,无序 N 项搜索用 O(√N) 次 oracle 查询,对经典有平方加速。

We are given an oracle with *N* allowed inputs. For one input *w* ("the winner") the corresponding output is 1, and for all other inputs the corresponding output is 0. The task is to find *w*. On a classical computer this requires $ \Omega(N) $ queries. The quantum algorithm of Lov Grover achieves this using $ O(\sqrt{N}) $ queries [48], which is optimal [216]. This algorithm has subsequently been generalized to search in the presence of multiple "winners" [15], evaluate the sum of an arbitrary function [15,16,73], find the mean, median, and global minimum of an arbitrary function [35,75, 255,465,472], take advantage of alternative initial states [100] or nonuniform probabilistic priors [123], work with oracles whose runtime varies between inputs [138], approximate definite integrals [77], and converge to a fixed-point [208, 209, 433]. Considerations on optimizing the depth of quantum search circuits are given in [405]. The generalization of Grover's algorithm known as amplitude estimation [17] is now an important primitive in quantum algorithms. Amplitude estimation forms the core of most known quantum algorithms related to collision finding and graph properties. One of the natural applications for Grover search is speeding up the solution to NP-complete problems such as 3-SAT. Doing so is nontrivial, because the best classical algorithm for 3-SAT is not quite a brute force search. Nevertheless, amplitude amplification enables a quadratic quantum speedup over the best classical 3-SAT algorithm, as shown in [133]. Quadratic speedups for other constraint satisfaction problems are obtained in [134]. (Slightly superquadratic speedups relative to brute search are obtained using means beyond amplitude amplification in [493,492].) For further examples of application of Grover search and amplitude amplification see [261, 262]. A problem closely related to, but harder than, Grover search, is spatial search, in which database queries are limited by some graph structure. On sufficiently well-connected graphs, $O(\sqrt{n})$ quantum query complexity is still achievable [274,275,303, 304, 305, 306, 330].

## 在本产品中搭建(本地可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [15] M. Boyer, G. Brassard, P. Høyer, and A. Tapp Tight bounds on quantum searching. *Fortschritte der Physik*, 46:493-505, 1998.
- [16] G. Brassard, P. Høyer, and A. Tapp Quantum counting. *arXiv:quant-ph/9805082*, 1998. — arXiv:quant-ph/9805082
- [17] Gilles Brassard, Peter Høyer, Michele Mosca, and Alain Tapp Quantum amplitude amplification and estimation. In Samuel J. Lomonaco Jr. and Howard E. Brandt, editors, *Quantum Computation and Quantum Information: A Millennium Volume*, volume 305 of * AMS Contemporary Mathematics Series*. American Mathematical Society, 2002. — arXiv:quant-ph/0005055
- [35] Christoph Dürr and Peter Høyer A quantum algorithm for finding the minimum. *arXiv:quant-ph/9607014*, 1996. — arXiv:quant-ph/9607014
- [48] Lov K. Grover Quantum mechanics helps in searching for a needle in a haystack. *Physical Review Letters*, 79(2):325-328, 1997. — arXiv:quant-ph/9605043
- [73] M. Mosca Quantum searching, counting, and amplitude amplification by eigenvector analysis. In R. Freivalds, editor, *Proceedings of International Workshop on Randomized Algorithms*, pages 90-100, 1998.
- [75] Ashwin Nayak and Felix Wu The quantum query complexity of approximating the median and related statistics. In *Proceedings of 31st ACM Symposium on the Theory of Computing*, 1999. — arXiv:quant-ph/9804066
- [77] Erich Novak Quantum complexity of integration. *Journal of Complexity*, 17:2-16, 2001. — arXiv:quant-ph/0008124
- [100] Eli Biham, Ofer Biham, David Biron, Markus Grassl, and Daniel Lidar Grover's quantum search algorithm for an arbitrary initial amplitude distribution. *Physical Review A*, 60(4):2742, 1999. — arXiv:quant-ph/9807027
- [123] Ashley Montanaro Quantum search with advice. In *Proceedings of the 5th conference on Theory of quantum computation, communication, and cryptography (TQC 2010)* — arXiv:0908.3066
- [133] Andris Ambainis Quantum Search Algorithms. *SIGACT News*, 35 (2):22-35, 2004. — arXiv:quant-ph/0504012
- [134] Nicolas J. Cerf, Lov K. Grover, and Colin P. Williams Nested quantum search and NP-hard problems. *Applicable Algebra in Engineering, Communication and Computing*, 10 (4-5):311-338, 2000.
- [138] Andris Ambainis Variable time amplitude amplification and a faster quantum algorithm for solving systems of linear equations. *arXiv:1010.4458*, 2010. — arXiv:1010.4458
- [208] Lov Grover Fixed-point quantum search. *Phys. Rev. Lett. 95(15):150501, 2005.* — arXiv:quant-ph/0503205
- [209] Tathagat Tulsi, Lov Grover, and Apoorva Patel A new algorithm for fixed point quantum search. *Quantum Information and Computation 6(6):483-494, 2005.* — arXiv:quant-ph/0505007
- [216] Charles H. Bennett, Ethan Bernstein, Gilles Brassard, and Umesh Vazirani Strengths and weaknesses of quantum computing *SIAM J. Comput. 26(5):1524-1540, 1997* — arXiv:quant-ph/9701001
- [255] L. A. B. Kowada, C. Lavor, R. Portugal, and C. M. H. de Figueiredo A new quantum algorithm for solving the minimum searching problem *International Journal of Quantum Information, Vol. 6, No. 3, pg. 427-436*, 2008.
- [261] David Cornwell Amplified Quantum Transforms *arXiv:1406.0190*, 2015. — arXiv:1406.0190
- [262] T. Laarhoven, M. Mosca, and J. van de Pol Solving the shortest vector problem in lattices faster using quantum search *Proceedings of PQCrypto13*, pp. 83-101, 2013. — arXiv:1301.6176
- [274] Andrew Childs and Jeffrey Goldstone Spatial search by quantum walk *Physical Review A*, 70:022314, 2004. — arXiv:quant-ph/0306054
- [275] Shantanav Chakraborty, Leonardo Novo, Andris Ambainis, and Yasser Omar Spatial search by quantum walk is optimal for almost all graphs *arXiv:1508.01327*, 2015. — arXiv:1508.01327
- [303] Thomas G. Wong Quantum walk search on Johnson graphs *arXiv:1601.04212*, 2016. — arXiv:1601.04212
- [304] Jonatan Janmark, David A. Meyer, and Thomas G. Wong Global symmetry is unnecessary for fast quantum search *Physical Review Letters* 112:210502, 2014. — arXiv:1403.2228
- [305] David A. Meyer and Thomas G. Wong Connectivity is a poor indicator of fast quantum search *Physical Review Letters* 114:110503, 2014. — arXiv:1409.5876
- [306] Thomas G. Wong Spatial search by continuous-time quantum walk with multiple marked vertices *Quantum Information Processing* 15(4):1411-1443, 2016. — arXiv:1409.5876
- [330] Peter Høyer and Mojtaba Komeili Efficient quantum walk on the grid with multiple marked elements *Proceedings of the 34th Symposium on Theoretical Aspects of Computer Science (STACS 2017)*, 42, 2016. — arXiv:1612.08958
- [405] Kun Zhang and Vladimir E. Korepin Low depth quantum search algorithm *arXiv:1908.04171*, 2019. — arXiv:1908.04171
- [433] András Gilyén, Yuan Su, Guang Hao Low, and Nathan Wiebe Quantum singular value transformation and beyond: exponential improvements for quantum matrix arithmetics *Proceedings of STOC 2019*, pg. 193-204 — arXiv:1806.01838
- [465] Robin Kothari and Ryan O'Donnell Mean estimation when you have the source code; or, quantum Monte Carlo methods *Proceedings of SODA23*, 1186-1215, 2023. — arXiv:2208.07544
- [472] Arjan Cornelissen, Yassine Hamoudi, Sofiene Jerbi Near-optimal quantum algorithms for multivariate mean estimation *Proceedings of STOC22*, 33-43, 2022. — arXiv:2111.09787
- [492] Alexander M. Dalzell, Nicola Pancotti, Earl T. Campbell, and Fernando G.S.L. Brandão Mind the gap: Achieving a super-Grover quantum speedup by jumping to the end *Proceedings of STOC23*, 1131 - 1144, 2023. — arXiv:2212.01513
- [493] M. B. Hastings A short path quantum algorithm for exact optimization *Quantum*, 2:78, 2018. — arXiv:1802.10124
