---
name: "Computing the Principal Eigenvector"
slug: "computing-the-principal-eigenvector"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial"
summary: "计算矩阵主特征向量(如 PageRank),特定条件下量子有多项式加速。"
quspect: "sandbox"
aliases: ["主特征向量", "PageRank", "最大特征向量", "幂迭代"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Computing the Principal Eigenvector

> 计算矩阵主特征向量(如 PageRank),特定条件下量子有多项式加速。

Given query access to the matrix elements of a $ d \times d $ Hermitian matrix *A*, our problem is to obtain the principal eigenvector of *A*, that is, the eigenvector corresponding to the largest eigenvalue. If we wished to obtain this eigenvector as a quantum state then this would be equivalent to the ground state problem. However, we instead want a classical description of the eigenvector. Quantum algorithms solving this and some related problems are given in [462]. The quantum of [462] runs in time $ \widetilde{O}(d^{3/2}) $ whereas the best classical algorithm runs in time $ \widetilde{O}(d^2) $.

## References cited by this entry

- [462] Yanlin Chen, András Gilyén, and Ronald de Wolf A quantum speed-up for approximating the top eigenvectors of a matrix *arXiv:2405.14765*, 2024. — arXiv:2405.14765
