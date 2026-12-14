---
name: "Junta Testing and Group Testing"
slug: "junta-testing-and-group-testing"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "junta 测试(找出真正相关的少数变量)与群体测试,量子有多项式加速。"
quspect: "tool"
aliases: ["junta测试", "群体测试", "相关变量检测", "group testing"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Junta Testing and Group Testing

> junta 测试(找出真正相关的少数变量)与群体测试,量子有多项式加速。

A function $f:\{0,1\}^n \to \{0,1\}$ is a *k*-junta if it depends on at most *k* of its input bits. The *k*-junta testing problem is to decide whether a given function is a *k*-junta or is $ \epsilon $-far from any *k*-junta. Although it is not obvious, this problem is closely related to group testing. A group testing problem is defined by a function $f:\{1,2,\ldots,n\} \to \{0,1\}$. One is given oracle access to *F*, which takes as input subsets of $ \{1,2,\ldots,n\} $. *F*(*S*) = 1 if there exists $x \in S $ such that *f*(*x*) = 1 and *F*(*S*) = 0 otherwise. In [266] a quantum algorithm is given solving the *k*-junta problem using $ \widetilde{O}(\sqrt{k/\epsilon}) $ queries and $ \widetilde{O}(n \sqrt{k/\epsilon}) $ time. This is a quadratic speedup over the classical complexity, and improves upon a previous quantum algorithm for *k*-junta testing given in [267]. A polynomial speedup for a gapped (*i.e.* approximation) version of group testing is also given in [266], improving upon the earlier results of [167,268].

## References cited by this entry

- [167] Andris Ambainis and Ashley Montanaro Quantum algorithms for search with wildcards and combinatorial group testing. *arXiv:1210.1148*, 2012. — arXiv:1210.1148
- [266] Andris Ambainis, Aleksandrs Belovs, Oded Regev, and Ronald de Wolf Efficient quantum algorithms for (gapped) group testing and junta testing *arXiv:1507.03126*, 2015. — arXiv:1507.03126
- [267] A. Atici and R. A. Servedio Quantum algorithms for learning and testing juntas *Quantum Information Processing*, 6(5):323-348, 2007. — arXiv:0707.3479
- [268] Aleksandrs Belovs Quantum algorithms for learning symmetric juntas via the adversary bound *Computational Complexity*, 24(2):255-293, 2015. (Also appears in proceedings of CCC'14). — arXiv:1311.6777
