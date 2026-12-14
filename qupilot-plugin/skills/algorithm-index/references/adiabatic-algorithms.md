---
name: "Adiabatic Algorithms"
slug: "adiabatic-algorithms"
category: "Optimization, Numerics, and Machine Learning"
speedup: "A plausible example of superpolynomial speedup appears in [arXiv:2311.00811]"
summary: "绝热量子计算,从易制备基态缓慢演化到问题哈密顿量基态求解优化。"
quspect: "sandbox"
aliases: ["绝热量子计算", "量子退火", "AQC", "绝热演化", "绝热优化"]
implementations:
  - "Classiq (Linear Solver) https://short.classiq.io/adiabatic_qlsp"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Adiabatic Algorithms

> 绝热量子计算,从易制备基态缓慢演化到问题哈密顿量基态求解优化。

In adiabatic quantum computation one starts with an initial Hamiltonian whose ground state is easy to prepare, and slowly varies the Hamiltonian to one whose ground state encodes the solution to some computational problem. By the adiabatic theorem, the system will track the instantaneous ground state provided the variation of the Hamiltonian is sufficiently slow. The runtime of an adiabatic algorithm scales at worst as $1/ \gamma^3 $ where $ \gamma $ is the minimum eigenvalue gap between the ground state and the first excited state [185]. If the Hamiltonian is varied sufficiently smoothly, one can improve this to $ \widetilde{O}(1/\gamma^2) $ [247]. Optimization by adiabatic quantum computation traces back to the pioneering works of [96, 186,199, 198, 509]. Adiabatic quantum algorithms for optimization problems typically use "stoquastic" Hamiltonians, which do not suffer from the sign problem. Such algorithms are sometimes referred to as quantum annealing. Adiabatic quantum computation with non-stoquastic Hamiltonians is as powerful as the quantum circuit model [97]. Adiabatic algorithms using stoquastic Hamiltonians are probably less powerful [183], but are likely more powerful than classical computation [429]. The asymptotic runtime of adiabatic optimization algorithms is notoriously difficult to analyze, but some progress has been achieved [179,180,181,182,187,188,189,190,191,226,508]. In the case that the Hamiltonian is a continuous variable Laplacian plus potential (or discretization of such) adiabatic optimization is sometimes referred to as quantum Hamiltonian descent [529]. A problem that is solved by quantum Hamiltonian descent in polynomial time but for which no polynomial time classical algorithm seems to be known is given in [530]. Adiabatic quantum computers can perform a process somewhat analogous to Grover search in $ O(\sqrt{N}) $ time [98]. Adiabatic quantum algorithms achieving quadratic speedup for a more general class of problems are constructed in [184] by adapting techniques from [85]. Adiabatic quantum algorithms have been proposed for several specific problems, including PageRank [176], machine learning [192, 195], finding Hadamard matrices [406], solving linear systems [517, 518] and graph problems [193, 194]. Some quantum simulation algorithms also use adiabatic state preparation.

## References cited by this entry

- [85] M. Szegedy Quantum speed-up of Markov chain based algorithms. In *Proceedings of the 45th IEEE Symposium on Foundations of Computer Science*, pg. 32, 2004.
- [96] Edward Farhi, Jeffrey Goldstone, Sam Gutmann, and Michael Sipser Quantum computation by adiabatic evolution. * arXiv:quant-ph/0001106 *, 2000. — arXiv:quant-ph/0001106
- [97] Dorit Aharonov, Wim van Dam, Julia Kempe, Zeph Landau, Seth Lloyd, and Oded Regev Adiabatic Quantum Computation is Equivalent to Standard Quantum Computation. *SIAM Journal on Computing*, 37(1):166-194, 2007. — arXiv:quant-ph/0405098
- [98] Jérémie Roland and Nicolas J. Cerf Quantum search by local adiabatic evolution. *Physical Review A*, 65(4):042308, 2002. — arXiv:quant-ph/0107015
- [176] Silvano Garnerone, Paolo Zanardi, and Daniel A. Lidar Adiabatic quantum algorithm for search engine ranking. *Physical Review Letters* 108:230506, 2012.
- [179] Boris Altshuler, Hari Krovi, and Jérémie Roland Anderson localization casts clouds over adiabatic quantum optimization. *Proceedings of the National Academy of Sciences* 107(28):12446-12450, 2010. — arXiv:0912.0746
- [180] Ben Reichardt The quantum adiabatic optimization algorithm and local minima. In *Proceedings of STOC 2004*, pg. 502-510. .
- [181] Edward Farhi, Jeffrey Goldstone, and Sam Gutmann Quantum adiabatic evolution algorithms versus simulated annealing. *arXiv:quant-ph/0201031*, 2002. — arXiv:quant-ph/0201031
- [182] E. Farhi, J. Goldstone, D. Gosset, S. Gutmann, H. B. Meyer, and P. Shor Quantum adiabatic algorithms, small gaps, and different paths. *Quantum Information and Computation*, 11(3/4):181-214, 2011. — arXiv:0909.4766
- [183] Sergey Bravyi, David P. DiVincenzo, Roberto I. Oliveira, and Barbara M. Terhal The Complexity of Stoquastic Local Hamiltonian Problems. *Quantum Information and Computation*, 8(5):361-385, 2008. — arXiv:quant-ph/0606140
- [184] Rolando D. Somma and Sergio Boixo Spectral gap amplification. *SIAM Journal on Computing*, 42:593-610, 2013. — arXiv:1110.2494
- [185] Sabine Jansen, Mary-Beth Ruskai, Ruedi Seiler Bounds for the adiabatic approximation with applications to quantum computation. *Journal of Mathematical Physics*, 48:102111, 2007. — arXiv:quant-ph/0603175
- [186] E. Farhi, J. Goldstone, S. Gutmann, J. Lapan, A. Lundgren, and D. Preda A Quantum Adiabatic Evolution Algorithm Applied to Random Instances of an NP-Complete Problem. *Science*, 292(5516):472-475, 2001. — arXiv:quant-ph/0104129
- [187] Edward Farhi, Jeffrey Goldstone, Sam Gutmann, and Daniel Nagaj How to make the quantum adiabatic algorithm fail. *International Journal of Quantum Information*, 6(3):503-516, 2008. — arXiv:quant-ph/0512159
- [188] Edward Farhi, Jeffrey Goldstone, Sam Gutmann, and Daniel Nagaj Unstructured randomness, small gaps, and localization. *Quantum Information and Computation*, 11(9/10):840-854, 2011. — arXiv:1010.0009
- [189] Edward Farhi, Jeffrey Goldstone, Sam Gutmann Quantum adiabatic evolution algorithms with different paths. *arXiv:quant-ph/0208135*, 2002. — arXiv:quant-ph/0208135
- [190] Wim van Dam, Michele Mosca, and Umesh Vazirani How powerful is adiabatic quantum computation? In *Proceedings of FOCS 2001*, pg. 279-287. arXiv:quant-ph/0206003 [See also this.] — arXiv:quant-ph/0206003
- [191] E. Farhi, D. Gosset, I. Hen, A. W. Sandvik, P. Shor, A. P. Young, and F. Zamponi The performance of the quantum adiabatic algorithm on random instances of two optimization problems on regular hypergraphs. *Physical Review A*, 86:052334, 2012. — arXiv:1208.3757
- [192] Kristen L. Pudenz and Daniel A. Lidar Quantum adiabatic machine learning. *Quantum Information Processing*, 12:2027, 2013. — arXiv:1109.0325
- [193] Frank Gaitan and Lane Clark Ramsey numbers and adiabatic quantum computing. *Physical Review Letters*, 108:010501, 2012. — arXiv:1103.1345
- [194] Frank Gaitan and Lane Clark Graph isomorphism and adiabatic quantum computing. *Physical Review A*, 89(2):022342, 2014. — arXiv:1304.5773
- [195] Hartmut Neven, Vasil S. Denchev, Geordie Rose, and William G. Macready Training a binary classifier with the quantum adiabatic algorithm. *arXiv:0811.0416*, 2008. — arXiv:0811.0416
- [198] S. Morita, H. Nishimori Mathematical foundation of quantum annealing. *Journal of Methematical Physics*, 49(12):125210, 2008.
- [199] A. B. Finnila, M. A. Gomez, C. Sebenik, C. Stenson, J. D. Doll Quantum annealing: a new method for minimizing multidimensional functions. *Chemical Physics Letters*, 219:343-348, 1994.
- [225] Lawrence M. Ioannou and Michele Mosca Limitations on some simple adiabatic quantum algorithms *International Journal of Quantum Information, 6(3):419-426, 2008.* — arXiv:quant-ph/0702241
- [247] Alexander Elgart and George A. Hagedorn A note on the switching adiabatic theorem *Journal of Mathematical Physics* 53(10):102202, 2012. — arXiv:1204.2318
- [406] Andriyan Bayo Suksmono and Yuichiro Minato Finding Hadamard matrices by a quantum annealing machine *Scientific Reports* 9:14380, 2019. — arXiv:1902.07890
- [429] Matthew B. Hastings The power of adiabatic quantum computation with no sign problem *arXiv:2005.03791* — arXiv:2005.03791
- [508] Bin Yan and Nikolai A. Sinitsyn Analytical solution for nonadiabatic quantum annealing to arbitrary Ising spin Hamiltonian *Nature Communications*, 13:2212, 2022.
- [509] Tadashi Kadowaki and Hidetoshi Nishimori Quantum Annealing in the Transverse Ising Model *Physical Review E*, 58:5355, 1998. — arXiv:cond-mat/9804280
- [517] Dong An and Lin Lin Quantum Linear System Solver Based on Time-optimal Adiabatic Quantum Computing and Quantum Approximate Optimization Algorithm *ACM Transactions on Quantum Computing*, 3(2):1–28, 2022. — arXiv:1909.05500
- [518] Pedro C. S. Costa, Dong An, Yuval R. Sanders, Yuan Su, Ryan Babbush, and Dominic W. Berry Optimal Scaling Quantum Linear-Systems Solver via Discrete Adiabatic Theorem *PRX Quantum*, 3:040303, 2022. — arXiv:2111.08152
- [529] Jiaqi Leng, Ethan Hickman, Joseph Li, and Xiaodi Wu Quantum Hamiltonian descent *arXiv:2303.04171*, 2023. — arXiv:2303.01471
- [530] Jiaqi Leng, Yufan Zheng, and Xiaodi Wu A quantum-classical performance separation in nonconvex optimization *arXiv:2311.00811*, 2023. — arXiv:2311.00811
