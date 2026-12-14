---
name: "Quantum Cryptanalysis"
slug: "quantum-cryptanalysis"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Various"
summary: "量子密码分析总目,除 Shor 破公钥外,还含对对称密码/哈希的 Grover 与 Simon 类攻击。"
quspect: "tool"
aliases: ["量子密码分析", "破解密码", "对称密码攻击", "Simon攻击", "密码攻击"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Quantum Cryptanalysis

> 量子密码分析总目,除 Shor 破公钥外,还含对对称密码/哈希的 Grover 与 Simon 类攻击。

It is well-known that Shor's algorithms for factoring and discrete logarithms [82,125] completely break the RSA and Diffie-Hellman cryptosystems, as well as their elliptic-curve-based variants [109, 14]. (A number of "post-quantum" public-key cryptosystems have been proposed to replace these primitives, which are not known to be broken by quantum attacks.) Beyond Shor's algorithm, there is a growing body of work on quantum algorithms specifically designed to attack cryptosystems. These generally fall into three categories. The first is quantum algorithms providing polynomial or sub-exponential time attacks on cryptosystems under standard assumptions. In particular, the algorithm of Childs, Jao, and Soukharev for finding isogenies of elliptic curves breaks certain elliptic curve based cryptosystems in subexponential time that were not already broken by Shor's algorithm [283]. The quantum algorithm of Eldar and Hallgren gives a solution to certain lattice problems [537] which may be a speedup over classical algorithms provided the parameter regime of the instance is chosen carefully [538]. A quantum line of attack on multivariate cryptosystems, whose potential advantage over classical attacks remains incompletely understood, is given in [539, 540, 541]. The second category is quantum algorithms achieving polynomial improvement over known classical cryptanalytic attacks by speeding up parts of these classical algorithms using Grover search, quantum collision finding, etc. Such attacks on private-key [284, 285, 288, 315, 316] and public-key [262, 287, 536] primitives, do not preclude the use of the associated cryptosystems but may influence choice of key size. The third category is attacks that make use of quantum superposition queries to block ciphers. These attacks in many cases completely break the cryptographic primitives [286, 289, 290, 291, 292]. However, in most practical situations such superposition queries are
unlikely to be feasible.

## References cited by this entry

- [14] D. Boneh and R. J. Lipton Quantum cryptanalysis of hidden linear functions. In Don Coppersmith, editor, *CRYPTO '95*, Lecture Notes in Computer Science, pages 424-437. Springer-Verlag, 1995.
- [82] Peter W. Shor Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer. *SIAM Journal on Computing*, 26(5):1484-1509, 1997. — arXiv:quant-ph/9508027
- [109] John Proos and Christof Zalka Shor's discrete logarithm quantum algorithm for elliptic curves. *Quantum Information and Computation*, Vol. 3, No. 4, pg.317-344, 2003. — arXiv:quant-ph/0301141
- [125] Peter Shor Algorithms for Quantum Computation: Discrete Logarithms and Factoring. In *Proceedings of FOCS 1994*, pg. 124-134.
- [262] T. Laarhoven, M. Mosca, and J. van de Pol Solving the shortest vector problem in lattices faster using quantum search *Proceedings of PQCrypto13*, pp. 83-101, 2013. — arXiv:1301.6176
- [283] Andrew M. Childs, David Jao, and Vladimir Soukharev Constructing elliptic curve isogenies in quantum subexponential time *Journal of Mathematical Cryptology*, 8(1):1-29 (2014) — arXiv:1012.4019
- [284] Markus Grassl, Brandon Langenberg, Martin Roetteler, and Rainer Steinwandt Applying Grover's algorithm to AES: quantum resource estimates *arXiv:1512.04965*, 2015. — arXiv:1512.04965
- [285] M. Ami, O. Di Matteo, V. Gheorghiu, M. Mosca, A. Parent, and J. Schanck Estimating the cost of generic quantum pre-image attacks on SHA-2 and SHA-3 *arXiv:1603.09383*, 2016. — arXiv:1603.09383
- [286] Marc Kaplan, Gaetan Leurent, Anthony Leverrier, and Maria Naya-Plasencia Quantum differential and linear cryptanalysis *arXiv:1510.05836*, 2015. — arXiv:1510.05836
- [287] Scott Fluhrer Quantum Cryptanalysis of NTRU *Cryptology ePrint Archive: Report 2015/676*, 2015.
- [288] Marc Kaplan Quantum attacks against iterated block ciphers *arXiv:1410.1434*, 2014. — arXiv:1410.1434
- [289] H. Kuwakado and M. Morii Quantum distinguisher between the 3-round Feistel cipher and the random permutation In *Proceedings of IEEE International Symposium on Information Theory (ISIT)*, pg. 2682-2685, 2010.
- [290] H. Kuwakado and M. Morii Security on the quantum-type Even-Mansour cipher In *Proceedings of International Symposium on Information Theory and its Applications (ISITA)*, pg. 312-316, 2012.
- [291] Martin Roetteler and Rainer Steinwandt A note on quantum related-key attacks *arXiv:1306.2301*, 2013. — arXiv:1306.2301
- [292] Thomas Santoli and Christian Schaffner Using Simon's algorithm to attack symmetric-key cryptographic primitives *arXiv:1603.07856*, 2016. — arXiv:1603.07856
- [315] Gilles Brassard, Peter Høyer, and Alain Tapp Quantum cryptanalysis of hash and claw-free functions In *Proceedings of the 3rd Latin American symposium on Theoretical Informatics (LATIN'98)*, pg. 163-169, 1998.
- [316] Daniel J. Bernstein Cost analysis of hash collisions: Will quantum computers make SHARCS obsolete? In *Proceedings of the 4th Workshop on Special-purpose Hardware for Attacking Cryptographic Systems (SHARCS'09)*, pg. 105-116, 2009. [available here]
- [536] André Chailloux and Johanna Loyer Lattice Sieving via Quantum Random Walks In *Proceedings of Asiacrypt*, pg. 63-91, 2021. — arXiv:2105.05608
- [537] Lior Eldar and Sean Hallgren An efficient quantum algorithm for lattice problems achieving subexponential approximation factor *arXiv:2201.13450*, 2022. — arXiv:2201.13450
- [538] Leo Ducas and Wessel van Woerden A note on a Claim of Eldar and Hallgren: LLL already solves it *github*, 2021.
- [539] Yu-Ao Chen and Xiao-Shan Gao Quantum Algorithm for Boolean Equation Solving and Quantum Algebraic Attack on Cryptosystems *Journal of Systems Science and Complexity* 35, 373-412, 2022. — arXiv:1712.06239
- [540] Yu-Ao Chen, Xiao-Shan Gao, and Chun-Ming Yuan Quantum Algorithm for Optimization and Polynomial System Solving over Finite Field and Application to Cryptanalysis *Journal of Systems Science and Complexity*, 2025. — arXiv:1802.03856
- [541] Jintai Ding, Vlad Gheorghiu, András Gilyén, Sean Hallgren, and Jianqiang Li Limitations of the Macaulay matrix approach for using the HHL algorithm to solve multivariate polynomial systems *Quantum* 7, 1069, 2023. — arXiv:2111.00405
