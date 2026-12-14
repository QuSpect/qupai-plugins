---
name: "Verifying Matrix Products"
slug: "verifying-matrix-products"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Polynomial"
summary: "验证 AB=C 是否成立,量子游走给出优于经典的多项式加速。"
quspect: "sandbox"
aliases: ["矩阵乘积验证", "验证AB=C", "Freivalds量子版"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Verifying Matrix Products

> 验证 AB=C 是否成立,量子游走给出优于经典的多项式加速。

Given three $ n \times n $ matrices, *A,B*, and *C*, the matrix product verification problem is to decide whether *AB=C*. Classically, the best known (randomized) algorithm achieves this in time $ O(n^2) $, whereas the best known classical algorithm for matrix multiplication runs in time $ O(n^{2.373}) $. Ambainis *et al.* discovered a quantum algorithm for this problem with runtime $ O(n^{7/4}) $ [6]. Subsequently, Buhrman and Špalek improved upon this, obtaining a quantum algorithm for this problem with runtime $ O(n^{5/3}) $ [ 19 ]. This latter algorithm is based on results regarding quantum walks that were proven in [85].

## References cited by this entry

- [6] A. Ambainis, H. Buhrman, P. Høyer, M. Karpinizki, and P. Kurur Quantum matrix verification. Unpublished Manuscript, 2002.
- [85] M. Szegedy Quantum speed-up of Markov chain based algorithms. In *Proceedings of the 45th IEEE Symposium on Foundations of Computer Science*, pg. 32, 2004.
