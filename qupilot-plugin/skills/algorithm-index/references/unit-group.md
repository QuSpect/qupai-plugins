---
name: "Unit Group"
slug: "unit-group"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "计算数域的单位群,归约到隐子群,超多项式加速。"
quspect: "large"
aliases: ["单位群", "数域单位群", "unit group"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Unit Group

> 计算数域的单位群,归约到隐子群,超多项式加速。

The number field $ \mathbb{Q}(\theta) $ is said to be of degree *d* if the lowest degree polynomial of which $ \theta $ is a root has degree *d*. The set $ \mathcal{O} $ of elements of $ \mathbb{Q}(\theta) $ which are roots of monic polynomials in $ \mathbb{Z}[x] $ forms a ring, called the ring of integers of $ \mathbb{Q}(\theta) $. The set of units (invertible elements) of the ring $ \mathcal{O} $ form a group denoted $ \mathcal{O}^* $. As shown by Hallgren [50], and independently by Schmidt and Vollmer [116], for any $ \mathbb{Q}(\theta) $ of fixed degree, a quantum computer can find in polynomial time a set of generators for $ \mathcal{O}^* $ given a description of $ \theta $. No polynomial time classical algorithm for this problem is known. Hallgren and collaborators subsequently discovered how to achieve polynomial scaling in the degree [213]. See also [329]. The algorithms rely on solving Abelian hidden subgroup problems over the additive group of real numbers.

## References cited by this entry

- [50] Sean Hallgren Fast quantum algorithms for computing the unit group and class group of a number field. In *Proceedings of the 37th ACM Symposium on Theory of Computing*, 2005.
- [116] Arthur Schmidt and Ulrich Vollmer Polynomial time quantum algorithm for the computation of the unit group of a number field. In *Proceedings of the 37th Symposium on the Theory of Computing*, pg. 475-480, 2005.
- [213] Kirsten Eisenträger, Sean Hallgren, Alexei Kitaev, and Fang Song A quantum algorithm for computing the unit group of an arbitrary degree number field In *Proceedings of STOC 2014* pg. 293-302.
- [329] Jean-François Biasse and Fang Song Efficient quantum algorithms for computing class groups and solving the principal ideal problem in arbitrary degree number fields *Proceedings of the 27th Annual ACM-SIAM Symposium on Discrete Algorithms (SODA '16)*, pg. 893-902, 2016.
