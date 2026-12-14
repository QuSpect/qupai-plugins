---
name: "Solving Linear Differential Equations"
slug: "solving-linear-differential-equations"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Superpolynomial"
summary: "求解线性常/偏微分方程组,常归约到线性系统求解;特定条件下指数加速。"
quspect: "sandbox"
aliases: ["线性微分方程", "求解ODE", "求解PDE", "微分方程求解"]
implementations:
  - "Classiq https://short.classiq.io/time_marching"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Solving Linear Differential Equations

> 求解线性常/偏微分方程组,常归约到线性系统求解;特定条件下指数加速。

Consider linear first order differential equation $ \frac{d}{dt} \mathbf{x} = A(t) \mathbf{x} + \mathbf{b}(t) $, where $ \mathbf{x} $ and $ \mathbf{b} $ are *N*-dimensional vectors and *A* is an $N \times N$ matrix. Given an initial condition $ \mathbf{x}(0) $ one wishes to compute the solution $ \mathbf{x}(t) $ at some later time *t* to some precision $ \epsilon $ in the sense that the normalized vector $ x(t)/\|x(t)\| $ produced has distance at most $ \epsilon $ from the exact solution. In [156], Berry gives a quantum algorithm for this problem that runs in time $ O(t^2 \mathrm{poly}(1/\epsilon) \mathrm{poly log} N) $, whereas the fastest classical algorithms run in time $ O ( t \ \mathrm{poly} N ) $. The final result is produced in the form of a quantum superposition state on $ O(\log N) $ qubits whose amplitudes contain the components of $ \mathbf{x}(t) $. The algorithm works by reducing the problem to linear algebra via a high-order finite difference method and applying the quantum linear algebra primitive of [104]. In [410] an improved quantum algorithm for this problem was given which brings the epsilon dependence down to $ \mathrm{poly log}(1/\epsilon) $. The quantum eigenvalue processing technique of [459] also yields efficiency improvements for solving linear differential equations. In [440] it is shown that quantum simulation of the linear ODEs governing coupled classical harmonic oscillators can be solved exponentially faster on quantum computers than classical computers when the connectivity is an expander graph. Related quantum algorithms have been developed to efficiently simulate certain dynamical systems with exponentially many fermionic degrees of freedom [513], bosonic degrees of freedom [514], and more general degrees of freedom [512]. Partial differential equations can be reduced to ordinary differential equations through discretization, and higher order differential equations can be reduced to first order through additional of auxiliary variables. Consequently, these more general problems can be solved through the methods of [156, 104]. However, quantum algorithms designed to solve these problems directly may be more efficient (and for specific problems one may analyze the complexity of tasks that are unspecified in a more general formulation such as preparation of relevant initial states). In [442], the scaling with precision is improved for simulating second order elliptic linear partial differential equations. In [249] a quantum algorithm is given which solves the wave equation by applying finite-element methods to reduce it to linear algebra and then applying the quantum linear algebra algorithm of [104] with preconditioning. In [369] a quantum algorithm is given for solving the wave equation by discretizing it with finite differences and massaging it into the form of a Schrodinger equation which is then simulated using the method of [245]. The problem solved by [369] is not equivalent to that solved by [249] because in [249] the problem is reduced to a time-independent one through assuming sinusoidal time dependence and applying separation of variables, whereas [369] solves the time-dependent problem. The quantum speedup achieved over classical methods for solving the wave equation in *d*-dimensions is polynomial for fixed *d* but exponential in *d*. Concrete resource estimates for quantum algorithms to solve differential equations are given in [412, 413, 414]. A quantum algorithm for solving linear partial differential equations using continuous-variable quantum computing is given in [415]. In [296] quantum finite element methods are analyzed in a general setting. A quantum spectral method for solving differential equations is given in [416]. Analysis of quantum algorithms applied to the heat equation in *d* dimensions is given in [446], finding that the speedup is at most quadratic.

## References cited by this entry

- [104] Aram W. Harrow, Avinatan Hassidim, and Seth Lloyd Quantum algorithm for solving linear systems of equations. *Physical Review Letters* 15(103):150502, 2009. — arXiv:0811.3171
- [156] Dominic Berry Quantum algorithms for solving linear differential equations. *J. Phys. A: Math. Theor.*47, 105301, 2014. . — arXiv:1010.2745
- [245] Dominic W. Berry, Andrew M. Childs, and Robin Kothari Hamiltonian simulation with nearly optimal dependence on all parameters *arXiv:1501.01715*, 2015. — arXiv:1501.01715
- [249] B. D. Clader, B. C. Jacobs, and C. R. Sprouse Preconditioned quantum linear system algorithm *Phys. Rev. Lett.* 110:250504, 2013. — arXiv:1301.2340
- [296] Ashley Montanaro and Sam Pallister Quantum algorithms and the finite element method *arXiv:1512.05903*, 2015. — arXiv:1512.05903
- [369] Pedro C.S. Costa, Stephen Jordan, and Aaron Ostrander Quantum algorithm for simulating the wave equation *arXiv:1711.05394*, 2017. — arXiv:1711.05394
- [410] Dominic W. Berry, Andrew M. Childs, Aaron Ostrander, and Guoming Wang Quantum algorithm for linear differential equations with exponentially improved dependence on precision *Communications in Mathematical Physics*, 356(3):1057-1081, 2017. — arXiv:1701.03684
- [412] Y. Cao, A. Papageorgiou, I. Petras, J. Traub, and S. Kais Quantum algorithm and circuit design solving the Poisson equation *New Journal of Physics* 15(1):013021, 2013. — arXiv:1207.2485
- [413] S. Wang, Z. Wang, W. Li, L. Fan, Z. Wei, and Y. Gu Quantum fast Poisson solver: the algorithm and modular circuit design *arXiv:1910.09756*, 2019. — arXiv:1910.09756
- [414] A. Scherer, B. Valiron, S.-C. Mau, S. Alexander, E. van den Berg, and T. Chapuran Concrete resource analysis of the quantum linear system algorithm used to compute the electromagnetic scattering crossection of a 2D target *Quantum Information Processing* 16:60, 2017. — arXiv:1505.06552
- [415] Juan Miguel Arrazola, Timjan Kalajdziavski, Christian Weedbrook, and Seth Lloyd Quantum algorithm for nonhomogeneous linear partial differential equations *Physical Review A* 100:032306, 2019. — arXiv:1809.02622
- [416] Andrew Childs and Jin-Peng Liu Quantum spectral methods for differential equations *arXiv:1901.00961* — arXiv:1901.00961
- [440] Ryan Babbush, Dominic W. Berry, Robin Kothari, Rolando D. Somma, and Nathan Wiebe Exponential quantum speedup in simulating coupled classical oscillators *Physical Review X* 13:041041, 2024. — arXiv:2303.13012
- [442] Andrew M. Childs, Jin-Peng Liu, and Aaron Ostrander High-precision quantum algorithms for partial differential equations *Quantum* 5:574, 2021. — arXiv:2002.07868
- [446] Noah Linden, Ashley Montanaro, Changpeng Shao Quantum vs. classical algorithms for solving the heat equation *Communications in Mathematical Physics* 395:601, 2022. — arXiv:2004.06516
- [459] Guang Hao Low and Yuan Su Quantum eigenvalue processing *arXiv:2401.06240*, 2024. — arXiv:2401.06240
- [512] Rolando D. Somma, Robbie King, Robin Kothari, Thomas O'Brien, and Ryan Babbush Shadow Hamiltonian Simulation *arXiv:2407.21775*, 2024. — arXiv:2407.21775
- [513] Maarten Stroeks, Daan Lenterman, Barbara Terhal, and Yaroslav Herasymenko Solving Free Fermion Problems on a Quantum Computer *arXiv:2409.04550*, 2024. — arXiv:2409.04550
- [514] Alice Barthe, M. Cerezo, Andrew T. Sornborger, Martín Larocca, and Diego García-Martín Gate-Based Quantum Simulation of Gaussian Bosonic Circuits on Exponentially Many Modes *Physical Review Letters*, 134:070604, 2025. — arXiv:2407.06290
