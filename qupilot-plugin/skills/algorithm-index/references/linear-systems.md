---
name: "Linear Systems"
slug: "linear-systems"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Superpolynomial"
summary: "HHL 算法,在特定条件下指数级加速求解稀疏良态线性方程组 Ax=b(输出是量子态)。"
quspect: "tool"
aliases: ["HHL", "HHL算法", "线性方程组", "解线性系统", "求解Ax=b", "量子线性代数"]
implementations:
  - "Classiq (HHL) https://short.classiq.io/hhl"
  - "Classiq (QSVT) https://short.classiq.io/qsvt_inversion"
  - "Cirq (HHL) https://github.com/quantumlib/Cirq/blob/main/examples/grover.py"
  - "Qrisp/Pennylane (HHL) https://pennylane.ai/qml/demos/linear_equations_hhl_qrisp_catalyst"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Linear Systems

> HHL 算法,在特定条件下指数级加速求解稀疏良态线性方程组 Ax=b(输出是量子态)。

We are given oracle access to an $ n \times n $ matrix *A* and some description of a vector *b*. We wish to find some property of *f(A)b* for some efficiently computable function *f*. Suppose *A* is a Hermitian matrix with *O*(polylog *n*) nonzero entries in each row and condition number *k*. As shown in [104], a quantum computer can in $ O(k^2 \log n) $
time compute to polynomial precision various expectation values of operators with respect to the vector *f(A)b* (provided that a quantum state proportional to *b* is efficiently constructable). For certain functions, such as *f(x)=1/x*, this procedure can be extended to non-Hermitian and even non-square *A*. The runtime of this algorithm was subsequently improved to $ O(k \log^3 k \log n) $ in [138]. Exponentially improved scaling of runtime with precision was obtained in [263]. Further improvement was achieved in [494]. Some methods to extend this algorithm to apply to non-sparse matrices have been proposed [309,402], although these require certain partial sums of the matrix elements to be pre-computed. Extensions of this quantum algorithm have been applied to problems of estimating electromagnetic scattering crossections [249] (see also [369] for a different approach), solving linear differential equations [156, 296], estimating electrical resistance of networks [210], computational chemistry [543], least-squares curve-fitting [169], solving Toeplitz systems [297], and machine learning [214,222,250,251,309]. However, the linear-systems-based quantum algorithms for recommendation systems [309] and principal component analysis [250] were subsequently "dequantized" by Tang [400, 401]. That is, Tang obtained polynomial time classical randomized algorithms for these problems, thus proving that the proposed quantum algorithms for these tasks do not achieve exponential speedup. Some limitations of the quantum machine learning algorithms based on linear systems are nicely summarized in [246]. In [220] it was shown that quantum computers can invert well-conditioned $ n \times n $ matrices using only $ O( \log n ) $ qubits, whereas the best classical algorithm uses order $ \log^2 n $ bits. Subsequent improvements to this quantum algorithm are given in [279]. Variants of the linear systems problem, including the computation of Moore-Penrose pseudoinverses, can be obtained as special cases of the quantum singular value transformation [433].

## References cited by this entry

- [104] Aram W. Harrow, Avinatan Hassidim, and Seth Lloyd Quantum algorithm for solving linear systems of equations. *Physical Review Letters* 15(103):150502, 2009. — arXiv:0811.3171
- [138] Andris Ambainis Variable time amplitude amplification and a faster quantum algorithm for solving systems of linear equations. *arXiv:1010.4458*, 2010. — arXiv:1010.4458
- [156] Dominic Berry Quantum algorithms for solving linear differential equations. *J. Phys. A: Math. Theor.*47, 105301, 2014. . — arXiv:1010.2745
- [169] Nathan Wiebe, Daniel Braun, and Seth Lloyd Quantum data-fitting. *Physical Review Letters* 109, 050505, 2012. — arXiv:1204.5242
- [210] Guoming Wang Quantum algorithms for approximating the effective resistances of electrical networks. *arXiv:1311.1851* — arXiv:1311.1851
- [214] Seth Lloyd, Masoud Mohseni, and Patrick Robentrost Quantum algorithms for supervised and unsupervised machine learning *arXiv:1307.0411* — arXiv:1307.0411
- [220] Amnon Ta-Shma Inverting well conditioned matrices in quantum logspace In *Proceedings of STOC 2013* pg. 881-890.
- [222] Seth Lloyd, Silvano Garnerone, and Paolo Zanardi Quantum algorithms for topological and geometric analysis of big data *arXiv:1408.3106* — arXiv:1408.3106
- [246] Scott Aaronson Read the fine print *Nature Physics* 11:291-293, 2015.
- [249] B. D. Clader, B. C. Jacobs, and C. R. Sprouse Preconditioned quantum linear system algorithm *Phys. Rev. Lett.* 110:250504, 2013. — arXiv:1301.2340
- [250] S. Lloyd, M. Mohseni, and P. Rebentrost Quantum principal component analysis *Nature Physics.* 10(9):631, 2014. — arXiv:1307.0401
- [251] Patrick Rebentrost, Masoud Mohseni, and Seth Lloyd Quantum support vector machine for big data classification *Phys. Rev. Lett.* 113, 130503, 2014. — arXiv:1307.0471
- [263] Andrew M. Childs, Robin Kothari, and Rolando D. Somma Quantum linear systems algorithm with exponentially improved dependence on precision *arXiv:1511.02306*, 2015. — arXiv:1511.02306
- [279] Bill Fefferman and Cedric Yen-Yu Lin A complete characterization of unitary quantum space *arXiv:1604.01384*, 2016. — arXiv:1604.01384
- [296] Ashley Montanaro and Sam Pallister Quantum algorithms and the finite element method *arXiv:1512.05903*, 2015. — arXiv:1512.05903
- [297] Lin-Chun Wan, Chao-Hua Yu, Shi-Jie Pan, Fei Gao, and Qiao-Yan Wen Quantum algorithm for the Toeplitz systems *arXiv:1608.02184*, 2016. — arXiv:1608.02184
- [309] Iordanis Kerenidis and Anupam Prakash Quantum recommendation systems *Innovations in Theoretical Computer Science (ITCS 2017)*, LIPIcs, vol. 67, pg. 1868-8969. — arXiv:1603.08675
- [369] Pedro C.S. Costa, Stephen Jordan, and Aaron Ostrander Quantum algorithm for simulating the wave equation *arXiv:1711.05394*, 2017. — arXiv:1711.05394
- [400] Ewin Tang A quantum-inspired classical algorithm for recommendation systems In *Proceedings of STOC 2019*, pg. 217-228. — arXiv:1807.04271
- [401] Ewin Tang Quantum-inspired classical algorithms for principal component analysis and supervised clustering *arXiv:1811.00414*, 2018. — arXiv:1811.00414
- [402] L. Wossnig, Z. Zhao, and A. Prakash A quantum linear system algorithm for dense matrices *Physical Review Letters* vol. 120, no. 5, pg. 050502, 2018. *arXiv:1704.06174*, 2017. — arXiv:1704.06174
- [433] András Gilyén, Yuan Su, Guang Hao Low, and Nathan Wiebe Quantum singular value transformation and beyond: exponential improvements for quantum matrix arithmetics *Proceedings of STOC 2019*, pg. 193-204 — arXiv:1806.01838
- [494] Pedro C.S. Costa, Dong An, Yuval R. Sanders, Yuan Su, Ryan Babbush, and Dominic W. Berry Optimal Scaling Quantum Linear-Systems Solver via Discrete Adiabatic Theorem *PRX Quantum*, 3:040303, 2022. — arXiv:2111.08152
- [543] B. Baskaran, A. S. Rawat, A. Jayashankar, D. Chakravarti, K. Sugisaki, S. Roy, S. Mandal, D. Mukherjee, and V. S. Prasannaa Adapting the Harrow-Hassidim-Lloyd algorithm to quantum many-body theory *Phys. Rev. Research*, 5:043113, 2023. — arXiv:2212.14781
