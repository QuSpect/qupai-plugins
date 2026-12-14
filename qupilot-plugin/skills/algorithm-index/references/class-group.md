---
name: "Class Group"
slug: "class-group"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "计算数域的理想类群,归约到隐子群,超多项式加速。"
quspect: "large"
aliases: ["类群", "理想类群", "class group"]
related: ["abelian-hidden-subgroup"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Class Group

> 计算数域的理想类群,归约到隐子群,超多项式加速。

The number field $ \mathbb{Q}(\theta) $ is said to be of degree *d* if the lowest degree polynomial of which $ \theta $ is a root has degree *d*. The set $ \mathcal{O} $ of elements of $ \mathbb{Q}(\theta) $ which are roots of monic polynomials in $ \mathbb{Z}[x] $ forms a ring, called the ring of integers of $ \mathbb{Q}(\theta) $, which is a Dedekind domain. For a Dedekind domain, the nonzero fractional ideals modulo the nonzero principal ideals form a group called the class group. As shown by Hallgren [50], a quantum computer can find a set of generators for the class group of the ring of integers of any constant degree number field, given a description of $ \theta $, in time poly(log($ | \mathcal{O} | $)). An improved quantum algorithm, whose runtime is also polynomial in *d* was subsequently given in [329]. No polynomial time classical algorithm for these problems are known. See also Abelian
hidden subgroup.

## References cited by this entry

- [50] Sean Hallgren Fast quantum algorithms for computing the unit group and class group of a number field. In *Proceedings of the 37th ACM Symposium on Theory of Computing*, 2005.
- [329] Jean-François Biasse and Fang Song Efficient quantum algorithms for computing class groups and solving the principal ideal problem in arbitrary degree number fields *Proceedings of the 27th Annual ACM-SIAM Symposium on Discrete Algorithms (SODA '16)*, pg. 893-902, 2016.
