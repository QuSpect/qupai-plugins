---
name: "Factoring"
slug: "factoring"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "Shor 算法,多项式时间分解 n 位整数的质因数,破解 RSA;核心是阶查找归约到 QFT。"
quspect: "partial"
aliases: ["Shor", "Shor算法", "因数分解", "大数分解", "质因数分解", "破解RSA", "整数分解"]
implementations:
  - "Classiq https://short.classiq.io/shor"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/shor.py"
  - "PennyLane https://pennylane.ai/codebook/shors-algorithm"
  - "Qrisp https://qrisp.eu/reference/Algorithms/Shor.html#shor"
related: ["abelian-hidden-subgroup"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Factoring

> Shor 算法,多项式时间分解 n 位整数的质因数,破解 RSA;核心是阶查找归约到 QFT。

Given an *n*-bit integer, find the prime factorization. The quantum algorithm of Peter Shor solves this in
$ \widetilde{O} (n^3) $ time [82,125]. The fastest known classical algorithm for integer factorization is the general number field sieve, which is believed to run in time $ 2^{\widetilde{O}(n^{1/3})} $. The best rigorously proven upper bound on the classical complexity of factoring is $ O(2^{n/5+o(1)}) $ from [542], improving upon [252, 362]. Shor's factoring algorithm breaks RSA public-key encryption and the closely related quantum algorithms for discrete logarithms break the DSA and ECDSA digital signature schemes and the Diffie-Hellman key-exchange protocol. A quantum algorithm even faster than Shor's for the special case of factoring “semiprimes”, which are widely used in cryptography, is given in [271]. If small factors exist, Shor's algorithm can be beaten by a quantum algorithm using Grover search to speed up the elliptic curve factorization method [366]. Additional optimized versions of Shor's algorithm are given in [384, 386, 431]. There are proposed classical public-key cryptosystems not believed to be broken by quantum algorithms, *cf.* [248]. At the core of Shor's factoring algorithm is order finding, which can be reduced to the Abelian hidden subgroup problem, which is solved using the quantum Fourier transform. A number of other problems are known to reduce to integer factorization including the membership problem for matrix groups over fields of odd order [253], and certain Diophantine problems relevant to the synthesis of quantum circuits [254].

## 在本产品中搭建(部分可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [82] Peter W. Shor Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer. *SIAM Journal on Computing*, 26(5):1484-1509, 1997. — arXiv:quant-ph/9508027
- [125] Peter Shor Algorithms for Quantum Computation: Discrete Logarithms and Factoring. In *Proceedings of FOCS 1994*, pg. 124-134.
- [248] Daniel J. Bernstein, Johannes Buchmann, and Erik Dahmen, *Eds.* Post-Quantum Cryptography *Springer*, 2009.
- [252] J. M. Pollard Theorems on factorization and primality testing *Proceedings of the Cambridge Philosophical Society.* 76:521-228, 1974.
- [253] L. Babai, R. Beals, and A. Seress Polynomial-time theory of matrix groups In *Proceedings of STOC 2009*, pg. 55-64.
- [254] Neil J. Ross and Peter Selinger Optimal ancilla-free Clifford+T approximations of z-rotations *arXiv:1403.2975*, 2014. — arXiv:1403.2975
- [271] Frédéric Grosshans, Thomas Lawson, François Morain, and Benjamin Smith Factoring safe semiprimes with a single quantum query *arXiv:1511.04385*, 2015. — arXiv:1511.04385
- [362] Volker Strassen Einige Resultate über Berechnungskomplexität In *Jahresbericht der Deutschen Mathematiker-Vereinigung*, 78(1):1-8, 1976/1977.
- [366] D. J. Bernstein, N. Heninger, P. Lou, and L. Valenta Post-quantum RSA *IACR e-print 2017/351*, 2017.
- [384] M. Ekerå and J. Håstad Quantum Algorithms for Computing Short Discrete Logarithms and Factoring RSA Integers *Proceedings of PQCrypto 2017*, pg. 347-363. (LNCS Volume 10346), 2017.
- [386] D. J. Bernstein, J.-F. Biasse, and M. Mosca A low-resource quantum factoring algorithm *Proceedings of PQCrypto 2017*, pg. 330-346 (LNCS Volume 10346), 2017.
- [431] Craig Gidney and Martin Ekera How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits *Quantum* 5:433, 2021. — arXiv:1905.09749
- [542] David Harvey and Markus Hittmeir A log-log speedup for exponent one-fifth deterministic integer factorization *arXiv:2105.11105*, 2021. — arXiv:2105.11105
