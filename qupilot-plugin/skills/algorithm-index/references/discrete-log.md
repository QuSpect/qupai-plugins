---
name: "Discrete-log"
slug: "discrete-log"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "Shor 类算法,多项式时间求离散对数,破解 DSA/ECDSA 与 Diffie-Hellman 密钥交换。"
quspect: "sandbox"
aliases: ["离散对数", "离散对数问题", "DLP", "破解ECDSA", "Diffie-Hellman"]
implementations:
  - "Classiq https://short.classiq.io/discrete_log"
  - "Qrisp https://github.com/diehoq/quantum-elliptic-curve-logarithm"
related: ["abelian-hidden-subgroup"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Discrete-log

> Shor 类算法,多项式时间求离散对数,破解 DSA/ECDSA 与 Diffie-Hellman 密钥交换。

We are given three *n*-bit numbers *a*, *b*, and *N*, with the promise that $ b = a^s \mod N $ for some *s*. The task is to find *s*. As shown by Shor [82], this can be achieved on a quantum computer in poly(*n*) time. The fastest known classical algorithm requires time superpolynomial in *n*. By similar techniques to those in [82], quantum computers can solve the discrete logarithm problem on elliptic curves, thereby breaking elliptic curve cryptography [109, 14]. Further optimizations to Shor's algorithm are given in [385, 432]. The superpolynomial quantum speedup has also been extended to the discrete logarithm problem on semigroups [203, 204]. See also Abelian hidden subgroup.

## References cited by this entry

- [14] D. Boneh and R. J. Lipton Quantum cryptanalysis of hidden linear functions. In Don Coppersmith, editor, *CRYPTO '95*, Lecture Notes in Computer Science, pages 424-437. Springer-Verlag, 1995.
- [82] Peter W. Shor Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer. *SIAM Journal on Computing*, 26(5):1484-1509, 1997. — arXiv:quant-ph/9508027
- [109] John Proos and Christof Zalka Shor's discrete logarithm quantum algorithm for elliptic curves. *Quantum Information and Computation*, Vol. 3, No. 4, pg.317-344, 2003. — arXiv:quant-ph/0301141
- [203] Andrew Childs and Gábor Ivanyos Quantum computation of discrete logarithms in semigroups. *arXiv:1310.6238*, 2013. — arXiv:1310.6238
- [204] Matan Banin and Boaz Tsaban A reduction of semigroup DLP to classic DLP. *arXiv:1310.7903*, 2013. — arXiv:1310.7903
- [385] M. Ekerå On post-processing in the quantum algorithm for computing short discrete logarithms *IACR ePrint Archive Report 2017/1122*, 2017.
- [432] Martin Roetteler, Michael Naehrig, Krysta M. Svore, and Kristin Lauter Quantum resource estimates for computing elliptic curve discrete logarithms *Proceedings of ASIACRYPT 2017* — arXiv:1706.06752
