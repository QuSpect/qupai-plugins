---
name: "Solving Nonlinear Differential Equations"
slug: "solving-nonlinear-differential-equations"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Superpolynomial"
summary: "求解非线性微分方程,通过线性化嵌入等技巧;适用范围与加速受限。"
quspect: "sandbox"
aliases: ["非线性微分方程", "非线性ODE", "非线性方程求解"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Solving Nonlinear Differential Equations

> 求解非线性微分方程,通过线性化嵌入等技巧;适用范围与加速受限。

A quantum algorithm for solving nonlinear differential equations, in the sense of obtaining a solution encoded in the amplitudes, is described in [411], which has exponential scaling in *t*. In [426] a method is introduced for solving nonlinear differential equations using Carleman linearization, whose runtime scales as $ O(t^2) $ when the differential equation satisfies the conditions necessary for the quantum algorithm to apply. Further analysis of and improvement to Carleman-based quantum algorithms are given in [434,441]. In [427], by drawing upon intuition from the nonlinear Schrodinger equation, another quantum algorithm is given for solving nonlinear differential equations that also scales as $ O(t^2) $. Note that, quantum algorithms for solving nonlinear equations generally encode the solution into the amplitudes of a quantum state, and thus unitarity implies that the algorithms will not be efficient if these solutions have norm that grows or shrinks too rapidly. A quantum algorithm for solving a nonlinear PDE called the Vlasov equation, which arises in plasma physics, is given in [417]. Several works give quantum algorithms to replace Monte Carlo simulations of nonlinear differential equations, reducing the runtime-dependence on precision from $ O(\epsilon^{-2})$ to $ O(\epsilon^{-1}) $. Specifically, [443, 447, 448, 450] do so in the context of finance (including stochastic differential equations), and [444, 445] do so in the context of fluid dynamics. A quantum heuristic for solving the Black-Scholes equation by relating it to imaginary-time Schrodinger evolution is proposed in [449].

## References cited by this entry

- [411] Sarah K. Leyton and Tobias J. Osborne Quantum algorithm to solve nonlinear differential equations *arXiv:0812.4423* — arXiv:0812.4423
- [417] Alexander Engle, Graeme Smith, and Scott E. Parker A quantum algorithm for the Vlasov equation *arXiv:1907.09418* — arXiv:1907.09418
- [426] J-P Liu, H. Kolden, H. Krovi, N. Loureiro, K. Trivisa, and A. M. Childs Efficient quantum algorithm for dissipative nonlinear differential equations *arXiv:2011.03185* — arXiv:2011.03185
- [427] S. Lloyd, G. De Palma, C. Gokler, B. Kiani, Z-W Liu, M. Marvian, F. Tennie, and T. Palmer Quantum algorithm for nonlinear differential equations *arXiv:2011.06571* — arXiv:2011.06571
- [434] Dong An, Di Fang, Stephen Jordan, Jin-Peng Liu, Guang Hao Low, and Jiasu Wang Efficient quantum algorithm for nonlinear reaction-diffusion equations and energy estimation *arXiv:2205.01141*, 2022. — arXiv:2205.01141
- [441] Hari Krovi Improved quantum algorithms for linear and nonlinear differential equations *Quantum* 7:913, 2023. — arXiv:2202.01054
- [443] Dong An, Noah Linden, Jin-Peng Liu, Ashley Montanaro, Changpeng Shao, and Jiasu Wang Quantum-accelerated multilevel Monte Carlo methods for stochastic differential equations in mathematical finance *Quantum* 5:481, 2021. — arXiv:2012.06283
- [444] G. Xu, A. J. Daley, P. Givi, and R. D. Somma Turbulent mixing simulation via a quantum algorithm *AIAA Journal* 56(2):687-699, 2018.
- [445] G. Xu, A. J. Daley, P. Givi, and R. D. Somma Quantum algorithm for the computation of the reactant conversion rate in homogeneous turbulence *Combustion Theory and Modelling* 23(6):1090-1104, 2018.
- [447] K. Kaneko, K. Miyamoto, N. Takeda, and K. Yoshino Quantum speedup of Monte Carlo integration in the directino of dimension and its application to finance *Quantum Information Processing* 20:185, 2021. — arXiv:2011.02165
- [448] P. Rebentrost, B. Gupt, and T. R. Bromley Quantum computational finance: Monte Carlo pricing of financial derivatives *Physical Review A* 98(2):022321, 2018. — arXiv:1805.00109
- [449] Javier Gonzalez-Conde, Ángel Rodríguez-Rozas, Enrique Solano, and Mikel Sanz Efficient Hamiltonian simulation for solving option price dynamics *Physical Review Research* 5:043220, 2024. — arXiv:2101.04023
- [450] Adam Bouland, Wim van Dam, Hamed Joorati, Iordanis Kerenidis, Anupam Prakash Prospects and challenges of quantum finance *arXiv:2011.06492*, 2020. — arXiv:2011.06492
