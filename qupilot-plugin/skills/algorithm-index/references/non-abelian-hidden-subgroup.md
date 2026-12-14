---
name: "Non-Abelian Hidden Subgroup"
slug: "non-abelian-hidden-subgroup"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "非阿贝尔隐子群问题,涵盖图同构与某些格问题;一般情形仍是开放难题。"
quspect: "sandbox"
aliases: ["非阿贝尔隐子群", "非阿贝尔HSP", "图同构相关"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Non-Abelian Hidden Subgroup

> 非阿贝尔隐子群问题,涵盖图同构与某些格问题;一般情形仍是开放难题。

Let *G* be a finitely generated group, and let *H* be some subgroup of *G* that has finitely many left cosets. Let *f* be a function on *G* such that for any $ g_1, g_2 $, $ f(g_1) = f(g_2) $ if and only if $ g_1 $ and $ g_2 $ are in the same left coset of *H*. The task is to find *H* (*i.e.* find a set of generators for *H*) by making queries to *f*. This is solvable on a quantum computer using $ O(\log(|G|) $ queries, whereas classically $ \Omega(|G|) $ are required [37,51]. However, this does not qualify as an efficient quantum algorithm because in general, it may take exponential time to process the quantum states obtained from these queries. Efficient quantum algorithms for the hidden subgroup problem are known for certain specific non-Abelian groups [81,55,72,53,9,22,56,71,57,43,44,28,126,207,273]. A slightly outdated survey is given in [69]. Of particular interest are the symmetric group and the dihedral group. A solution for the symmetric group would solve graph isomorphism. A solution for the dihedral group would solve certain lattice problems [78]. Despite much effort, no polynomial-time solution for these groups is known, except in special cases [312]. However, Kuperberg [66] found a time $ 2^{O( \sqrt{\log N})}) $ algorithm for finding a hidden subgroup of the dihedral group $ D_N $. Regev subsequently improved this algorithm so that it uses not only subexponential time but also polynomial space [79]. A further improvement in the asymptotic scaling of the required number of qubits is obtained in [218]. Quantum query speedups (though not necessarily efficient quantum algorithms in terms of gate count) for somewhat more general problems of testing for isomorphisms of functions under sets of permutations are given in [311]

## References cited by this entry

- [9] Dave Bacon, Andrew M. Childs, and Wim van Dam From optimal measurement to efficient quantum algorithms for the hidden subgroup problem over semidirect product groups. In *Proceedings of the 46th IEEE Symposium on Foundations of Computer Science*, pages 469-478, 2005. — arXiv:quant-ph/0504083
- [22] Dong Pyo Chi, Jeong San Kim, and Soojoon Lee Notes on the hidden subgroup problem on some semi-direct product groups. * Phys. Lett. A* 359(2):114-116, 2006. — arXiv:quant-ph/0604172
- [28] Andrew M. Childs and Wim van Dam Quantum algorithm for a generalized hidden shift problem. In *Proceedings of the 18th ACM-SIAM Symposium on Discrete Algorithms*, pages 1225-1232, 2007. — arXiv:quant-ph/0507190
- [37] Mark Ettinger, Peter Høyer, and Emanuel Knill The quantum query complexity of the hidden subgroup problem is polynomial. *Information Processing Letters*, 91(1):43-48, 2004. — arXiv:quant-ph/0401083
- [43] K. Friedl, G. Ivanyos, F. Magniez, M. Santha, and P. Sen Hidden translation and translating coset in quantum computing. *SIAM Journal on Computing* Vol. 43, pp. 1-24, 2014. Appeared earlier in *Proceedings of the 35th ACM Symposium on Theory of Computing*, pages 1-9, 2003. — arXiv:quant-ph/0211091
- [44] D. Gavinsky Quantum solution to the hidden subgroup problem for poly-near-Hamiltonian-groups. *Quantum Information and Computation*, 4:229-235, 2004.
- [51] Sean Hallgren, Alexander Russell, and Amnon Ta-Shma Normal subgroup reconstruction and quantum computation using group representations. *SIAM Journal on Computing*, 32(4):916-934, 2003.
- [53] Yoshifumi Inui and François Le Gall Efficient quantum algorithms for the hidden subgroup problem over a class of semi-direct product groups. *Quantum Information and Computation*, 7(5/6):559-570, 2007. — arXiv:quant-ph/0412033
- [55] Gábor Ivanyos, Frédéric Magniez, and Miklos Santha Efficient quantum algorithms for some instances of the non-abelian hidden subgroup problem. In *Proceedings of the 13th ACM Symposium on Parallel Algorithms and Architectures*, pages 263-270, 2001. — arXiv:quant-ph/0102014
- [56] Gábor Ivanyos, Luc Sanselme, and Miklos Santha An efficient quantum algorithm for the hidden subgroup problem in extraspecial groups. In *Proceedings of the 24th Symposium on Theoretical Aspects of Computer Science*, 2007. — arXiv:quant-ph/0701235
- [57] Gábor Ivanyos, Luc Sanselme, and Miklos Santha An efficient quantum algorithm for the hidden subgroup problem in nil-2 groups. In *LATIN 2008: Theoretical Informatics*, pg. 759-771, Springer (LNCS 4957). — arXiv:0707.1260
- [66] Greg Kuperberg A subexponential-time quantum algorithm for the dihedral hidden subgroup problem. *SIAM Journal on Computing*, 35(1):170-188, 2005. — arXiv:quant-ph/0302112
- [69] Chris Lomont The hidden subgroup problem - review and open problems. *arXiv:quant-ph/0411037*, 2004. — arXiv:quant-ph/0411037
- [71] Carlos Magno, M. Cosme, and Renato Portugal Quantum algorithm for the hidden subgroup problem on a class of semidirect product groups. *arXiv:quant-ph/0703223*, 2007. — arXiv:quant-ph/0703223
- [72] Cristopher Moore, Daniel Rockmore, Alexander Russell, and Leonard Schulman The power of basis selection in Fourier sampling: the hidden subgroup problem in affine groups. In *Proceedings of the 15th ACM-SIAM Symposium on Discrete Algorithms*, pages 1113-1122, 2004. — arXiv:quant-ph/0211124
- [78] Oded Regev Quantum computation and lattice problems. In *Proceedings of the 43rd Symposium on Foundations of Computer Science*, 2002. — arXiv:cs/0304005
- [79] Oded Regev A subexponential time algorithm for the dihedral hidden subgroup problem with polynomial space. *arXiv:quant-ph/0406151*, 2004. — arXiv:quant-ph/0406151
- [81] Martin Roetteler and Thomas Beth Polynomial-time solution to the hidden subgroup problem for a class of non-abelian groups. *arXiv:quant-ph/9812070*, 1998. — arXiv:quant-ph/9812070
- [126] Aaron Denney, Cristopher Moore, and Alex Russell Finding conjugate stabilizer subgroups in PSL(2;q) and related groups. *Quantum Information and Computation* 10(3):282-291, 2010. — arXiv:0809.2445
- [207] Nolan Wallach A quantum polylog algorithm for non-normal maximal cyclic hidden subgroups in the affine group of a finite field. *arXiv:1308.1415*, 2013. — arXiv:1308.1415
- [218] Greg Kuperberg Another subexponential-time quantum algorithm for the dihedral hidden subgroup problem In *Proceedings of TQC pg. 20-34, 2013* — arXiv:1112.3333
- [273] Juan Bermejo-Vega and Kevin C. Zatloukal Abelian hypergroups and quantum computation *arXiv:1509.05806*, 2015. — arXiv:1509.05806
- [311] Aram W. Harrow and Ashley Montanaro Sequential measurements, disturbance, and property testing *arXiv:1607.03236*, 2016. — arXiv:1607.03236
- [312] Martin Roetteler Quantum algorithms for abelian difference sets and applications to dihedral hidden subgroups *arXiv:1608.02005*, 2016. — arXiv:1608.02005
