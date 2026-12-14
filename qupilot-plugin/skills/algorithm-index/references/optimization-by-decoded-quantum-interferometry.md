---
name: "Optimization by Decoded Quantum Interferometry"
slug: "optimization-by-decoded-quantum-interferometry"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Superpolynomial"
summary: "解码量子干涉(DQI),对某些优化问题给出超多项式加速的新框架。"
quspect: "sandbox"
aliases: ["解码量子干涉", "DQI", "干涉优化"]
implementations:
  - "Classiq https://short.classiq.io/dqi"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Optimization by Decoded Quantum Interferometry

> 解码量子干涉(DQI),对某些优化问题给出超多项式加速的新框架。

In [453] a method called Decoded Quantum Interferometry (DQI) is introduced which reduces optimization problems to decoding problems using quantum Fourier transforms. This produces approximate optima, where the number of constraints satisfied is determined by the number of errors that can be decoded. If each constraint depends on a limited number of variables then the resulting decoding problem is for a classical LDPC code. These can be decoded from large numbers of errors using efficient classical algorithms such as belief propagation. Additional structure in the constraints also translates over to the decoding problem and can in some cases be exploited. In particular, certain problems of finding a degree *n* polynomial over a finite field $ \mathbb{F}_p $ that approximates as well as possible a given data set are reduced via DQI to decoding of Reed-Solomon codes. Because efficient classical algorithms are known that decode Reed-Solomon codes with many errors (half their distance), DQI achieves a very good approximation to the original polynomial regression problems, which is not known to be achievable by any classical polynomial time algorithm, thus achieving apparent exponential speedup. Improved quantum decoding methods, which yield an expansion in the parameter regime for which DQI can satisfy all constraints in the OPI problem were introduced in [534]. An extension of the DQI algorithm to problems with quadratic constraints is given in [544]. An apparent superpolynomial speedup by DQI for a problem related to algebraic geometry codes is given in [547]. A limitation on the the performance of DQI applied to MaxCut is proven in [545]. A generalization of DQI for preparing Gibbs states and low energy eigenstates of Hamiltonians is given in [546]. The results of [454] giving a quartic speedup for a problem of planted inference and the results of [455] giving an exponential separation between quantum and classical query complexity for a random oracle, although not originally phrased as quantum optimization algorithms, bear close relationships to DQI. DQI is a quantum algorithm built upon Regev's reduction [78,5], and as such, can benefit from recent insights into this reduction, such as [448,449,550,551].

## References cited by this entry

- [5] Dorit Aharonov and Amnon Ta-Shma Adiabatic quantum state generation and statistical zero knowledge. In *Proceedings of the 35th ACM Symposium on Theory of Computing*, 2003. — arXiv:quant-ph/0301023
- [78] Oded Regev Quantum computation and lattice problems. In *Proceedings of the 43rd Symposium on Foundations of Computer Science*, 2002. — arXiv:cs/0304005
- [453] Stephen P. Jordan, Noah Shutty, Mary Wootters, Adam Zalcman, Alexander Schmidhuber, Robbie King, Sergei V. Isakov, and Ryan Babbush Optimization by Decoded Quantum Interferometry *Nature* 646:831-836, 2025. . — arXiv:2408.08292
- [454] Alexander Schmidhuber, Ryan O'Donnell, Robin Kothari, Ryan Babbush Quartic quantum speedups for planted inference *arXiv:2406.19378*, 2024. — arXiv:2406.19378
- [455] Takashi Yamakawa and Mark Zhandry Verifiable Quantum Advantage without Structure *Journal of the ACM* 71(3):1-50. — arXiv:2204.02063
- [534] André Chailloux and Jean-Pierre Tillich Quantum advantage from soft decoders *arXiv:2411.12553*, 2024. — arXiv:2411.12553
- [544] Daniel Cohen Hillel Optimization of Quadratic Constraints by Decoded Quantum Interferometry *arXiv:2510.08061*, 2025. — arXiv:2510.08061
- [545] Ojas Parekh No Quantum Advantage in Decoded Quantum Interferometry for MaxCut *arXiv:2509.19966*, 2025. — arXiv:2509.19966
- [546] Alexander Schmidhuber, Jonathan Z. Lu, Noah Shutty, Stephen Jordan, Alexander Poremba, and Yihui Quek Hamiltonian Decoded Quantum Interferometry *arXiv:2510.07913*, 2025. — arXiv:2510.07913
- [548] André Chailloux and Jean-Pierre Tillich The Quantum Decoding Problem *arXiv:2310.20651*, 2023. — arXiv:2310.20651
- [549] Agathe Blanvillain, André Chailloux, and Jean-Pierre Tillich The Quantum Decoding Problem : Tight Achievability Bounds and Application to Regev's Reduction *arXiv:2509.24796*, 2025. — arXiv:2509.24796
- [550] André Chailloux and Paul Hermouet On the Quantum Equivalence between $ \textrm{S} | \textrm{LWE} \rangle $ and ISIS *arXiv:2510.06097*, 2025. — arXiv:2510.06097
- [551] Quentin Buzet and André Chailloux Fine-Grained Unambiguous Measurements *arXiv:2510.07298*, 2025. — arXiv:2510.07298
