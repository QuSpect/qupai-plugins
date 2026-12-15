---
name: "Search with Wildcards"
slug: "search-with-wildcards"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "带通配符的搜索问题,量子对经典有多项式加速。"
quspect: "sandbox"
aliases: ["通配符搜索", "带通配搜索", "wildcard search"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Search with Wildcards

> 带通配符的搜索问题,量子对经典有多项式加速。

The search with wildcards problem is to identify a hidden *n*-bit string *x* by making queries to an oracle *f*. Given $ S \subseteq \{1,2,\ldots,n\} $ and $ y \in \{0,1\}^{|S|} $, *f* returns one if the substring of *x* specified by *S* is equal to *y*, and returns zero otherwise. Classically, this problem has query complexity $\Theta(n)$. As shown in [167], the quantum query complexity of this problem is $ \Theta(\sqrt{n}) $. Interestingly, this quadratic speedup is achieved not through amplitude amplification or quantum walks, but rather through use of the so-called Pretty Good Measurement. The paper [167] also gives a quantum speedup for the related problem of combinatorial group testing. This result and subsequent faster quantum algorithms for group testing are discussed in the entry on Junta Testing and Group Testing.

## References cited by this entry

- [167] Andris Ambainis and Ashley Montanaro Quantum algorithms for search with wildcards and combinatorial group testing. *arXiv:1210.1148*, 2012. — arXiv:1210.1148
