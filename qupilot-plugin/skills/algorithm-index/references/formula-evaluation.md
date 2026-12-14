---
name: "Formula Evaluation"
slug: "formula-evaluation"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "布尔公式(如 NAND 树)求值,量子游走对经典有多项式加速;与博弈树搜索相关。"
quspect: "sandbox"
aliases: ["公式求值", "布尔公式求值", "NAND树", "博弈树求值", "AND-OR树"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Formula Evaluation

> 布尔公式(如 NAND 树)求值,量子游走对经典有多项式加速;与博弈树搜索相关。

A Boolean expression is called a formula if each variable is used only once. A formula corresponds to a circuit with no fanout, which consequently has the topology of a tree. By Reichardt's span-program formalism, it is now known [158] that the quantum query complexity of any formula of *O*(1) fanin on *N* variables is $ \Theta(\sqrt{N}) $. This result culminates from a long line of work [27,8,80,159,160], which started with the discovery by Farhi *et al.* [38] that NAND trees on $ 2^n $ variables can be evaluated on quantum computers in time $ O(2^{0.5n}) $ using a continuous-time quantum walk, whereas classical computers require $ \Omega(2^{0.753n}) $ queries. In many cases, the quantum formula-evaluation algorithms are efficient not only in query complexity but also in time-complexity. The span-program formalism also yields quantum query complexity lower bounds [149]. Although originally discovered from a different point of view, Grover's algorithm can be regarded as a special case of formula evaluation in which every gate is OR. The quantum complexity of evaluating non-boolean formulas has also been studied [29], but is not as fully understood. Childs *et al.* have generalized to the case in which input variables may be repeated (*i.e.* the first layer of the circuit may include fanout) [101]. They obtained a quantum algorithm using $ O(\min \{N,\sqrt{S},N^{1/2} G^{1/4} \}) $ queries, where *N* is the number of input variables not including multiplicities, *S* is the number of inputs counting multiplicities, and *G* is the number of gates in the formula. References [164], [165], and [269] consider special cases of the NAND tree problem in which the number of NAND gates taking unequal inputs is limited. Some of these cases yield superpolynomial separation between quantum and classical query complexity.

## References cited by this entry

- [8] Andris Ambainis, Andrew M. Childs, Ben W.Reichardt, Robert Špalek, and Shengyu Zheng Every AND-OR formula of size N can be evaluated in time $ n^{1/2+o(1)} $ on a quantum computer. In *Proceedings of the 48th IEEE Symposium on the Foundations of Computer Science*, pages 363-372, 2007. — arXiv:quant-ph/0703015
- [27] Andrew M. Childs, Richard Cleve, Stephen P. Jordan, and David Yonge-Mallo Discrete-query quantum algorithm for NAND trees. *Theory of Computing*, 5:119-123, 2009. — arXiv:quant-ph/0702160
- [29] Richard Cleve, Dmitry Gavinsky, and David L. Yonge-Mallo Quantum algorithms for evaluating MIN-MAX trees. In *Theory of Quantum Computation, Communication, and Cryptography*, pages 11-15, Springer, 2008. (LNCS Vol. 5106) — arXiv:0710.5794
- [38] Edward Farhi, Jeffrey Goldstone, and Sam Gutmann A quantum algorithm for the Hamiltonian NAND tree. *Theory of Computing* 4:169-190, 2008. — arXiv:quant-ph/0702144
- [80] Ben Reichardt and Robert Špalek Span-program-based quantum algorithm for evaluating formulas. *Proceedings of STOC 2008* — arXiv:0710.2630
- [101] Andrew Childs, Shelby Kimmel, and Robin Kothari The quantum query complexity of read-many formulas In *Proceedings of ESA 2012*, pg. 337-348, Springer. (LNCS 7501) — arXiv:1112.0548
- [149] Ben Reichardt Span programs and quantum query complexity: The general adversary bound is nearly tight for every Boolean function. In *Proceedings of the 50th IEEE Symposium on Foundations of Computer Science (FOCS '09)*, pg. 544-551, 2009. — arXiv:0904.2759
- [158] Ben W. Reichardt Reflections for quantum query algorithms. In *Proceedings of the 22nd ACM-SIAM Symposium on Discrete Algorithms (SODA)*, pg. 560-569, 2011. — arXiv:1005.1601
- [159] Ben W. Reichardt Span-program-based quantum algorithm for evaluating unbalanced formulas. *arXiv:0907.1622*, 2009. — arXiv:0907.1622
- [160] Ben W. Reichardt Faster quantum algorithm for evaluating game trees. In *Proceedings of the 22nd ACM-SIAM Symposium on Discrete Algorithms (SODA)*, pg. 546-559, 2011. — arXiv:0907.1623
- [164] Bohua Zhan, Shelby Kimmel, and Avinatan Hassidim Super-polynomial quantum speed-ups for Boolean evaluation trees with hidden structure. *ITCS 2012: Proceedings of the 3rd Innovations in Theoretical Computer Science*, ACM, pg. 249-265. — arXiv:1101.0796
- [165] Shelby Kimmel Quantum adversary (upper) bound. *39th International Colloquium on Automata, Languages and Programming - ICALP 2012* Volume 7391, p. 557-568. — arXiv:1101.0797
- [269] Stacey Jeffery and Shelby Kimmel NAND-trees, average choice complexity, and effective resistance *arXiv:1511.02235*, 2015. — arXiv:1511.02235
