---
name: "Matrix Rank"
slug: "matrix-rank"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "估计矩阵的秩,量子对经典有多项式加速。"
quspect: "sandbox"
aliases: ["矩阵秩", "秩估计", "matrix rank"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Matrix Rank

> 估计矩阵的秩,量子对经典有多项式加速。

Suppose we are given oracle access to the (integer) entries of an $ n \times m $ matrix *A*. We wish to determine the rank of the matrix. Classically this requires order *nm* queries. Building on [149], Belovs [150] gives a quantum algorithm that can use fewer queries given a promise that the rank of the matrix is at least *r*. Specifically, Belovs' algorithm uses $ O(\sqrt{r(n-r+1)}LT) $ queries, where *L* is the root-mean-square of the reciprocals of the *r* largest singular values of *A* and *T* is a factor that depends on the sparsity of the matrix. For general *A*, $ T = O(\sqrt{nm}) $. If *A* has at most *k* nonzero entries in any row or column then $ T = O(k \log(n+m)) $. (To achieve the corresponding query complexity in the *k*-sparse case, the oracle must take a column index as input, and provide a list of the nonzero matrix elements from that column as output.) As an important special case, one can use these quantum algorithms for the problem of determining whether a square matrix is singular, which is sometimes referred to as the determinant problem. For general *A* the quantum query complexity of the determinant problem is no lower than the classical query complexity [151]. However, [151] does not rule out a quantum speedup given a promise on *A*, such as sparseness or lack of small singular values.

## References cited by this entry

- [149] Ben Reichardt Span programs and quantum query complexity: The general adversary bound is nearly tight for every Boolean function. In *Proceedings of the 50th IEEE Symposium on Foundations of Computer Science (FOCS '09)*, pg. 544-551, 2009. — arXiv:0904.2759
- [150] Aleksandrs Belovs Span-program-based quantum algorithm for the rank problem. *arXiv:1103.0842*, 2011. — arXiv:1103.0842
- [151] Sebastian Dörn and Thomas Thierauf The quantum query complexity of the determinant. *Information Processing Letters* Vol. 109, No. 6, pg. 305-328, 2009.
