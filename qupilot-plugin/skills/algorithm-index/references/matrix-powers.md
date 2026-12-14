---
name: "Matrix Powers"
slug: "matrix-powers"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "计算矩阵高次幂的元素,特定条件下超多项式加速。"
quspect: "sandbox"
aliases: ["矩阵幂", "矩阵乘方", "matrix powers"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Matrix Powers

> 计算矩阵高次幂的元素,特定条件下超多项式加速。

Quantum computers have an exponential advantage in approximating matrix elements of powers of exponentially large sparse matrices. Suppose we are have an $ N \times N $ symmetric matrix *A* such that there are at most polylog(*N*) nonzero entries in each row, and given a row index, the set of nonzero entries can be efficiently computed. The task is, for any 1 < *i* < *N*, and any *m* polylogarithmic in *N*, to approximate $ (A^m)_{ii} $ the $ i^{\mathrm{th}} $ diagonal matrix element of $ A^m $. The approximation is additive to within $ b^m \epsilon $ where *b* is a given upper bound on |*A*| and $ \epsilon $ is of order 1/polylog(*N*). As shown by Janzing and Wocjan, this problem is PromiseBQP-complete, as is the corresponding problem for off-diagonal matrix elements [60]. Thus, quantum computers can solve it in polynomial time, but classical computers probably cannot.

## References cited by this entry

- [60] Dominik Janzing and Pawel Wocjan A simple promiseBQP-complete matrix problem. *Theory of Computing*, 3:61-79, 2007. — arXiv:quant-ph/0606229
