---
name: "Principal Ideal"
slug: "principal-ideal"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "判定理想是否主理想并求生成元,归约到隐子群,超多项式加速。"
quspect: "large"
aliases: ["主理想", "主理想判定", "principal ideal"]
related: ["abelian-hidden-subgroup"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Principal Ideal

> 判定理想是否主理想并求生成元,归约到隐子群,超多项式加速。

We are given an *n*-bit integer *d* and an invertible ideal *I* of the ring $ \mathbb{Z}[\sqrt{d}] $. *I* is a principal ideal if there exists $ \alpha \in \mathbb{Q}(\sqrt{d}) $ such that $ I = \alpha \mathbb{Z}[\sqrt{d}] $. $ \alpha $ may be exponentially large in *d*. Therefore $ \alpha $ cannot in general even be written down in polynomial time. However, $ \lfloor \log \alpha \rceil $ uniquely identifies $ \alpha $. The task is to determine whether *I* is principal and if so find $ \lfloor \log \alpha \rceil $. As shown by Hallgren, this can be done in polynomial time on a quantum computer [49]. A modified quantum algorithm for this problem using fewer qubits was given in [131]. A quantum algorithm solving the principal ideal problem in number fields of arbitrary degree (*i.e.* scaling polynomially in the degree) was subsequently given in [329]. Factoring reduces to solving Pell's equation, which reduces to the principal ideal problem. Thus the principal ideal problem is at least as hard as factoring and therefore is probably not in P. See also Abelian hidden subgroup.

## References cited by this entry

- [49] Sean Hallgren Polynomial-time quantum algorithms for Pell's equation and the principal ideal problem. In *Proceedings of the 34th ACM Symposium on Theory of Computing*, 2002.
- [131] Arthur Schmidt Quantum Algorithms for many-to-one Functions to Solve the Regulator and the Principal Ideal Problem. *arXiv:0912.4807*, 2009. — arXiv:0912.4807
- [329] Jean-François Biasse and Fang Song Efficient quantum algorithms for computing class groups and solving the principal ideal problem in arbitrary degree number fields *Proceedings of the 27th Annual ACM-SIAM Symposium on Discrete Algorithms (SODA '16)*, pg. 893-902, 2016.
