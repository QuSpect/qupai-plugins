---
name: "Double-bracket quantum algorithms"
slug: "double-bracket-quantum-algorithms"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Unknown"
summary: "双括号量子算法,用对角化流迭代逼近本征态/对角化;加速幅度尚未完全确定。"
quspect: "sandbox"
aliases: ["双括号", "double-bracket", "DBQA", "对角化流"]
implementations:
  - "Numpy https://github.com/marekgluza/DBQITE/blob/main/README.md"
  - "Qibo https://github.com/qiboteam/boostvqe"
  - "Qrisp https://qrisp.eu/reference/Algorithms/QITE.html"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Double-bracket quantum algorithms

> 双括号量子算法,用对角化流迭代逼近本征态/对角化;加速幅度尚未完全确定。

Double-bracket flows (DBF) are non-unitary matrix-valued differential equations whose stable equilibria arise as unitary rotations of the input matrix and can encode solutions to optimization problems, linear programming, QR decomposition, sorting and others [321]. In [522], Gluza proposed to use group-commutators to implement linear discretizations of these equations in the Hamiltonian simulation oracle model of the input matrix and described convergence properties of recursive quantum algorithm for matrix diagonalization that approximates the Glazek-Wilson-Wegner DBF but has an inefficient runtime. In [524] Gluza et al. showed that imaginary-time evolution is the Brockett DBF and gave a quantum algorithm DB-QITE converging to the ground-state, with exponential rate in the number of recursive steps if system size is fixed, ground-state unique and initialization has a non-trivial overlap with it. (See also [523].) In [526] Suzuki et al. proved unitary synthesis formulas for quantum signal processing via polynomials using the Hamiltonian simulation oracle and gave a quantum algorithm DB-QSP with exponential runtime in the degree of Hamiltonian but not involving post-selection. The common feature of these algorithms is the use of approximations to exponentials of commutators by product formulas, synthesis of unitaries without auxiliary qubits and exponential convergence to fix-points. DBFs are Riemannian-gradient descent flows on the unitary manifold which explains the appearance of commutators (exponentials of commutators are Riemannian gradients on the unitary manifold) and exponential convergence to fix-points (gradient descent algorithms converge with linear exponent) [525]. Double-bracket quantum algorithms in some cases have very high depth due to their recursive construction. Methods for reducing the circuit depth of double-bracket quantum algorithms, at the expense of greater qubit requirements, are given in [519] by using methods in [250, 520].

## References cited by this entry

- [250] S. Lloyd, M. Mohseni, and P. Rebentrost Quantum principal component analysis *Nature Physics.* 10(9):631, 2014. — arXiv:1307.0401
- [519] Jeongrak Son, Marek Gluza, Ryuji Takagi, and Nelly H. Y. Ng Quantum Dynamic Programming *Phys. Rev. Lett.*, 134, 180602,2025. — arXiv:2403.09187
- [520] Fuchuan Wei, Zhenhuan Liu, Guoding Liu, Zizhao Han, Xiongfeng Ma, Dong-Ling Deng, and Zhengwei Liu Simulating non-completely positive actions via exponentiation of Hermitian-preserving maps *npj Quantum Information* 10:134, 2024. — arXiv:2308.07956
- [522] Marek Gluza Double-bracket quantum algorithms for diagonalization *Quantum* 8, 1316, 2012. — arXiv:2206.11772
- [524] Marek Gluza, Jeongrak Son, Bi Hong Tiang, Yudai Suzuki, Zoë Holmes, and Nelly H. Y. Ng Double-bracket quantum algorithms for quantum imaginary-time evolution *arXiv:2412.04554*, 2024 — arXiv:2412.04554
- [525] René Zander, Raphael Seidel, Li Xiaoyue, and Marek Gluza Role of Riemannian geometry in double-bracket quantum imaginary-time *arXiv:2504.01065*, 2025 — arXiv:2504.01065
