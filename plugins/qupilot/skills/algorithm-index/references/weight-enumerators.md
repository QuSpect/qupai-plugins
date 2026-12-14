---
name: "Weight Enumerators"
slug: "weight-enumerators"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "判定二次符号重量枚举(QWGT)在给定承诺下的符号,该问题 BQP 完全;这不是计算普通码的重量枚举多项式。"
quspect: "tool"
aliases: ["重量枚举", "码重分布", "weight enumerator"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Weight Enumerators

> 判定二次符号重量枚举(QWGT)在给定承诺下的符号,该问题 BQP 完全;这不是计算普通码的重量枚举多项式。

Let *C* be a code on *n* bits, *i.e.* a subset of $ \mathbb{Z}_2^n $. The weight enumerator of *C* is $ S_C(x,y) = \sum_{c \in C} x^{|c|} y^{n-|c|} $ where |*c*| denotes the Hamming weight of *c*. Weight enumerators have many uses in the study of classical codes. If *C* is a linear code, it can be defined by $ C = \{c: Ac = 0\} $ where *A* is a matrix over $ \mathbb{Z}_2 $ In this case $ S_C(x,y) = \sum_{c:Ac=0} x^{|c|} y^{n-|c|} $. Quadratically signed weight enumerators (QWGTs) are a generalization of this: $ S(A,B,x,y) = \sum_{c:Ac=0} (-1)^{c^T B c} x^{|c|} y^{n-|c|} $. Now consider the following special case. Let *A* be an $ n \times n $ matrix over $ \mathbb{Z}_2 $ such that diag(*A*)=I. Let lwtr(*A*) be the lower triangular matrix resulting from setting all entries above the diagonal in *A* to zero. Let *l,k* be positive integers. Given the promise that $ |S(A,\mathrm{lwtr}(A),k,l)| \geq \frac{1}{2} (k^2+l^2)^{n/2} $ the problem of determining the sign of $ S(A,\mathrm{lwtr}(A),k,l) $ is BQP-complete, as shown by Knill and Laflamme in [65]. The evaluation of QWGTs is also closely related to the evaluation of Ising and Potts model partition functions [67,45,46].

## References cited by this entry

- [45] Joseph Geraci A new connection between quantum circuits, graphs and the Ising partition function *Quantum Information Processing*, 7(5):227-242, 2008. — arXiv:0801.4833
- [46] Joseph Geraci and Frank Van Bussel A theorem on the quantum evaluation of weight enumerators for a certain class of cyclic Codes with a note on cyclotomic cosets. *arXiv:cs/0703129*, 2007. — arXiv:cs/0703129
- [65] E. Knill and R. Laflamme Quantum computation and quadratically signed weight enumerators. *Information Processing Letters*, 79(4):173-179, 2001. — arXiv:quant-ph/9909094
- [67] Daniel A. Lidar On the quantum computational complexity of the Ising spin glass partition function and of knot invariants. *New Journal of Physics* Vol. 6, pg. 167, 2004. — arXiv:quant-ph/0309064
