---
name: "Matrix Commutativity"
slug: "matrix-commutativity"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "判定一组矩阵是否两两可交换,量子游走给出多项式加速。"
quspect: "sandbox"
aliases: ["矩阵可交换性", "矩阵对易", "是否交换"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Matrix Commutativity

> 判定一组矩阵是否两两可交换,量子游走给出多项式加速。

We are given oracle access to *k* matrices, each of which are $ n \times n $. Given integers $ i,j \in \{1,2,\ldots,n\} $, and $ x \in \{1,2,\ldots,k\} $ the oracle returns the *ij* matrix element of the $ x^{\mathrm{th}} $ matrix. The task is to decide whether all of these *k* matrices commute. As shown by Itakura [54], this can be achieved on a quantum computer using $ O(k^{4/5}n^{9/5}) $ queries, whereas classically this requires $ \Omega( k n^2 ) $ queries.

## References cited by this entry

- [54] Yuki Kelly Itakura Quantum algorithm for commutativity testing of a matrix set. Master's thesis, University of Waterloo, 2005. — arXiv:quant-ph/0509206
