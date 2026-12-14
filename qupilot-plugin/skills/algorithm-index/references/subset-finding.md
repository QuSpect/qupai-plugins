---
name: "Subset finding"
slug: "subset-finding"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "找满足给定关系的 k 元子集(k-distinctness 等),量子游走给多项式加速。"
quspect: "sandbox"
aliases: ["子集查找", "k-子集", "subset finding", "k-distinctness"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Subset finding

> 找满足给定关系的 k 元子集(k-distinctness 等),量子游走给多项式加速。

We are oracle access to a function $ f:D \to R $ where *D* and *R* are finite sets. Some property $ P \subset (D \times R)^k $ is specified, for example as an explicit list. Our task is to find a size-*k* subset of *D* satisfying *P*, *i.e.* $ ((x_1,f(x_1)),\ldots,(x_k,f(x_k))) \in P $, or reject if none exists. As usual, we wish to do this with the minimum number of queries to *f*. Generalizing the result of [7], it was shown in [162] that this can be achieved using $O(|D|^{k/(k+1)}) $ quantum queries. As an noteworthy special case, this algorithm solves the *k*-subset-sum problem of finding *k* numbers from a list with some desired sum. A matching lower bound for the quantum query complexity is proven in [163].

## References cited by this entry

- [7] Andris Ambainis Quantum walk algorithm for element distinctness. *SIAM Journal on Computing*, 37:210-239, 2007. — arXiv:quant-ph/0311001
- [162] Andrew M. Childs and Jason M. Eisenberg Quantum algorithms for subset finding. *Quantum Information and Computation* 5(7):593-604, 2005. — arXiv:quant-ph/0311038
- [163] Aleksandrs Belovs and Robert Špalek Adversary lower bound for the k-sum problem. In *Proceedings of ITCS 2013*, pg. 323-328. — arXiv:1206.6528
