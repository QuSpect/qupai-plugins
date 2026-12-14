---
name: "Matrix Multiplication over Semirings"
slug: "matrix-multiplication-over-semirings"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "半环(如布尔/热带)上的矩阵乘法,量子有多项式加速;与最短路等相关。"
quspect: "tool"
aliases: ["半环矩阵乘", "布尔矩阵乘", "最短路矩阵"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Matrix Multiplication over Semirings

> 半环(如布尔/热带)上的矩阵乘法,量子有多项式加速;与最短路等相关。

A semiring is a set endowed with addition and multiplication operations that obey all the axioms of a ring except the existence additive inverses. Matrix multiplication over various semirings has many applications to graph problems. Matrix multiplication over semirings can be sped up by straightforward Grover improvements upon schoolbook multiplication, yielding a quantum algorithm that multiplies a pair of $n \times n$ matrices in $ \widetilde{O}(n^{5/2}) $ time. For some semirings this algorithm outperforms the fastest known classical algorithms and for some semirings it does not [206]. A case of particular interest is the Boolean semiring, in which OR serves as addition and AND serves as multiplication. No quantum algorithm is known for Boolean semiring matrix multiplication in the general case that beats the best classical algorithm, which has complexity $ n^{2.373} $. However, for sparse input our output, quantum speedups are known. Specifically, let *A,B* be *n* by *n* Boolean matrices. Let *C*=*AB*, and let *l* be the number of entries of *C* that are equal to 1 (*i.e.* TRUE). Improving upon [19, 155, 157], the best known upper bound on quantum query complexity is $\widetilde{O}(n \sqrt{l}) $, as shown in [161]. If instead the input matrices are sparse, a quantum speedup over the fastest known classical algorithm also has been found in a certain regime [206]. For detailed comparison to classical algorithms, see [155, 206]. Quantum algorithms have been found to perform matrix multiplication over the (max,min) semiring in $\widetilde{O}(n^{2.473})$ time and over the distance dominance semiring in $\widetilde{O}(n^{2.458})$ time [206]. The fastest known classical algorithm for both of these problems has $\widetilde{O}(n^{2.687})$
complexity.

## References cited by this entry

- [19] Harry Buhrman and Robert Špalek Quantum verification of matrix products. In *Proceedings of the 17th ACM-SIAM Symposium on Discrete Algorithms*, pages 880-889, 2006. — arXiv:quant-ph/0409035
- [155] François Le Gall Improved output-sensitive quantum algorithms for Boolean matrix multiplication. In *Proceedings of the 23rd Annual ACM-SIAM Symposium on Discrete Algorithms (SODA '12)*, 2012.
- [157] Virginia Vassilevska Williams and Ryan Williams Subcubic equivalences between path, matrix, and triangle problems. In *51st IEEE Symposium on Foundations of Computer Science (FOCS '10)* pg. 645 - 654, 2010.
- [161] Stacey Jeffery, Robin Kothari, and Frédéric Magniez Improving quantum query complexity of Boolean matrix multiplication using graph collision. In *Proceedings of ICALP 2012*, pg. 522-532. — arXiv:1112.5855
- [206] François Le Gall and Harumichi Nishimura Quantum algorithms for matrix products over semirings. *arXiv:1310.3898*, 2013. — arXiv:1310.3898
