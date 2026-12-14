---
name: "Subset-sum"
slug: "subset-sum"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Polynomial"
summary: "子集和判定问题(NP 完全),量子给出对暴力搜索的多项式加速。"
quspect: "tool"
aliases: ["子集和", "子集求和", "背包问题相关", "subset sum"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Subset-sum

> 子集和判定问题(NP 完全),量子给出对暴力搜索的多项式加速。

Given a list of integers $ x_1,\ldots,x_n $, and a target integer *s*, the subset-sum problem is to determine whether the sum of any subset of the given integers adds up to *s*. This problem is NP-complete, and therefore is unlikely to be solvable by classical or quantum algorithms with polynomial worst-case complexity. In the hard instances the given integers are of order $ 2^n $ and much research on subset sum focuses on average case instances in this regime. In [178], a quantum algorithm is given that solves such instances in time $ 2^{0.241n} $, up to polynomial factors. This quantum algorithm works by applying a variant of Ambainis's quantum walk algorithm for element-distinctness [7] to speed up a sophisticated classical algorithm for this problem due to Howgrave-Graham and Joux. The fastest known classical algorithm for such instances of subset-sum runs in time $ 2^{0.291n} $, up to polynomial factors [404].

## References cited by this entry

- [7] Andris Ambainis Quantum walk algorithm for element distinctness. *SIAM Journal on Computing*, 37:210-239, 2007. — arXiv:quant-ph/0311001
- [178] Daniel J. Bernstein, Stacey Jeffery, Tanja Lange, and Alexander Meurer Quantum algorithms for the subset-sum problem. from cr.yp.to.
- [404] Anja Becker, Jean-Sebastien Coron, and Antoine Joux Improved generic algorithms for hard knapsacks *Proceedings of Eurocrypt 2011* pg. 364-385
