---
name: "Matrix Elements and Multiplicity Coefficients of Group Representations"
slug: "matrix-elements-and-multiplicity-coefficients-of-group-representations"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "计算群表示的矩阵元与重数(如 Clebsch-Gordan)系数,超多项式加速。"
quspect: "sandbox"
aliases: ["群表示", "矩阵元", "重数系数", "CG系数", "表示论"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Matrix Elements and Multiplicity Coefficients of Group Representations

> 计算群表示的矩阵元与重数(如 Clebsch-Gordan)系数,超多项式加速。

All representations of finite groups and compact linear groups can be expressed as unitary matrices given an appropriate choice of basis. Conjugating the regular representation of a group by the quantum Fourier transform circuit over that group yields a direct sum of the group's irreducible representations. Thus, the efficient quantum Fourier transform over the symmetric group [196], together with the Hadamard test, yields a fast quantum algorithm for additively approximating individual matrix elements of the arbitrary irreducible representations of $ S_n $. Similarly, using the quantum Schur transform [197], one can efficiently approximate matrix elements of the irreducible representations of SU(n) that have polynomial weight. Direct implementations of individual irreducible representations for the groups U(n), SU(n), SO(n), and $ A_n $ by efficient quantum circuits are given in [106]. Instances that appear to be exponentially hard for known classical algorithms are also identified in [106]. Kronecker coefficients count the multiplicity of a given irreducible representation in the tensor product of a given pair of irreducible representations. In [460] it was shown that normalized Kronecker coefficients of the symmetric group can be approximated to within an additive inverse polynomial error by a polynomial time quantum algorithm, whereas no polynomial time classical algorithm achieving this was known at the time. These quantum speedups were generalized to other multiplicity coefficients of the symmetric group in [516]. Prompted by these results, the state of the art in classical algorithms for computing Kronecker coefficients and more general multiplicity coefficients was improved in [515]. Nevertheless, as discussed in [516], these advances do not eliminate all quantum speedups for approximating
multiplicity coefficients.

## References cited by this entry

- [106] Stephen P. Jordan Fast quantum algorithms for approximating the irreducible representations of groups. *arXiv:0811.0562*, 2008. — arXiv:0811.0562
- [196] Robert Beals Quantum computation of Fourier transforms over symmetric groups. In *Proceedings of STOC 1997*, pg. 48-53.
- [197] Dave Bacon, Isaac L. Chuang, and Aram W. Harrow The quantum Schur transform: I. efficient qudit circuits. In *Proceedings of SODA 2007*, pg. 1235-1244. — arXiv:quant-ph/0601001
- [460] Sergey Bravyi, Anirban Chowdhury, David Gosset, Vojtěch Havlíček, and Guanyu Zhu Quantum complexity of the Kronecker coefficients *PRX Quantum* 5(1):010329, 2023. — arXiv:2302.11454
- [515] Greta Panova Polynomial time classical versus quantum algorithms for representation theoretic multiplicities *arXiv:2502.20253*, 2025. — arXiv:2502.20253
- [516] Martin Larocca and Vojtech Havlicek Quantum Algorithms for Representation-Theoretic Multiplicities *arXiv:2407.17649*, 2024. — arXiv:2407.17649
