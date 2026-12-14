---
name: "Preparing Eigenstates and Thermal States"
slug: "preparing-eigenstates-and-thermal-states"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "制备哈密顿量的本征态或热(吉布斯)态,常配相位估计;量子化学与凝聚态的基础子程序。"
quspect: "partial"
aliases: ["本征态制备", "热态制备", "基态制备", "相位估计制备", "基态能量", "VQE", "变分本征求解", "QPE", "量子相位估计", "相位估计", "phase estimation"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Preparing Eigenstates and Thermal States

> 制备哈密顿量的本征态或热(吉布斯)态,常配相位估计;量子化学与凝聚态的基础子程序。

Although the problem of finding ground energies of local Hamiltonians is QMA-complete and therefore probably requires exponential time on a quantum computer in the worst case, quantum algorithms have been developed to approximate ground states [102,231,232,233,234,235,308,321,322,373,380,381], low energy states [463], and thermal states [132,121,281,282,307,456,491,500,502] for some classes of Hamiltonians. Quantum algorithms have also been developed to prepare equilibrium states for some classes of master equations [430]. Efficient quantum algorithms have been also obtained for preparing certain classes of tensor network states [323,324,325,326,327,328]. Interestingly, simulating Hamiltonian time evolution, as well as some problems preparing ground and thermal states can all be done as special cases of the quantum singular value transformation [433]. A versatile method for preparing eigenstates and thermal states of Hamiltonians by simulating a sequence of imaginary time evolutions and exploiting locality was introduced in [533].

## 在本产品中搭建(部分可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [102] Alán Aspuru-Guzik, Anthony D. Dutoi, Peter J. Love, and Martin Head-Gordon Simulated quantum computation of molecular energies. *Science*, 309(5741):1704-1707, 2005. — arXiv:quant-ph/0604193
- [121] David Poulin and Pawel Wocjan Sampling from the thermal quantum Gibbs state and evaluating partition functions with a quantum computer. *Physical Review Letters* 103:220502, 2009. — arXiv:0905.2199
- [132] K. Temme, T.J. Osborne, K.G. Vollbrecht, D. Poulin, and F. Verstraete Quantum Metropolis Sampling. *Nature*, Vol. 471, pg. 87-90, 2011. — arXiv:0911.3635
- [231] Hefeng Wang, Sabre Kais, Alán Aspuru-Guzik, and Mark R. Hoffmann. Quantum algorithm for obtaining the energy spectrum of molecular systems *Physical Chemistry Chemical Physics, 10(35):5388-5393, 2008.* — arXiv:0907.0854
- [232] Ivan Kassal and Alán Aspuru-Guzik Quantum algorithm for molecular properties and geometry optimization *Journal of Chemical Physics, 131(22), 2009.* — arXiv:0908.1921
- [233] James D. Whitfield, Jacob Biamonte, and Alán Aspuru-Guzik Simulation of electronic structure Hamiltonians using quantum computers *Molecular Physics, 109(5):735-750, 2011.* — arXiv:1001.3855
- [234] Borzu Toloui and Peter J. Love Quantum algorithms for quantum chemistry based on the sparsity of the CI-matrix *arXiv:1312.2529* — arXiv:1312.2579
- [235] James D. Whitfield Spin-free quantum computational simulations and symmetry adapted states *Journal of Chemical Physics, 139(2):021105, 2013.* — arXiv:1306.1147
- [281] Arnau Riera, Christian Gogolin, and Jens Eisert Thermalization in nature and on a quantum computer *Physical Review Letters*, 108:080402 (2012) — arXiv:1102.2389
- [282] Michael J. Kastoryano and Fernando G. S. L. Brandao Quantum Gibbs Samplers: the commuting case *Communications in Mathematical Physics*, 344(3):915-957 (2016) — arXiv:1409.3435
- [307] Anirban Naryan Chowdhury and Rolando D. Somma Quantum algorithms for Gibbs sampling and hitting-time estimation *arXiv:1603.02940*, 2016. — arXiv:1603.02940
- [308] Edward Farhi, Shelby Kimmel, and Kristan Temme A quantum version of Schoning's algorithm applied to quantum 2-SAT *arXiv:1603.06985*, 2016. — arXiv:1603.06985
- [321] Or Sattath and Itai Arad A constructive quantum Lovász local lemma for commuting projectors *Quantum Information and Computation*, 15(11/12)987-996pg, 2015. — arXiv:1310.7766
- [322] Martin Schwarz, Toby S. Cubitt, and Frank Verstraete An information-theoretic proof of the constructive commutative quantum Lovász local lemma *arXiv:1311.6474* — arXiv:1311.6474
- [323] C. Shoen, E. Solano, F. Verstraete, J. I. Cirac, and M. M. Wolf Sequential generation of entangled multi-qubit states *Physical Review Letters*, 95:110503, 2005. — arXiv:quant-ph/0501096
- [324] C. Shoen, K. Hammerer, M. M. Wolf, J. I. Cirac, and E. Solano Sequential generation of matrix-product states in cavity QED *Physical Review A*, 75:032311, 2007. — arXiv:quant-ph/0612101
- [325] Yimin Ge, András Molnár, and J. Ignacio Cirac Rapid adiabatic preparation of injective PEPS and Gibbs states *Physical Review Letters*, 116:080503, 2016. — arXiv:1508.00570
- [326] Martin Schwarz, Kristan Temme, and Frank Verstraete Preparing projected entangled pair states on a quantum computer *Physical Review Letters*, 108:110502, 2012. — arXiv:1104.1410
- [327] Martin Schwarz, Toby S. Cubitt, Kristan Temme, Frank Verstraete, and David Perez-Garcia Preparing topological PEPS on a quantum computer *Physical Review A*, 88:032321, 2013. — arXiv:1211.4050
- [328] M. Schwarz, O. Buerschaper, and J. Eisert Approximating local observables on projected entangled pair states *arXiv:1606.06301*, 2016. — arXiv:1606.06301
- [373] Yimin Ge, Jordi Tura, and J. Ignacio Cirac Faster ground state preparation and high-precision ground energy estimation on a quantum computer *arXiv:1712.03193*, 2017. — arXiv:1712.03193
- [380] R. Babbush, D. Berry, M. Kieferová, G. H. Low, Y. Sanders, A. Sherer, and N. Wiebe Improved techniques for preparing eigenstates of Fermionic Hamiltonians *arXiv:1711.10460*, 2017. — arXiv:1711.10460
- [381] D. Poulin, A. Kitaev, D. S. Steiger, M. B. Hasting, and M. Troyer Fast quantum algorithm for spectral properties *arXiv:1711.11025*, 2017. — arXiv:1711.11025
- [430] Nathan Ramusat and Vincenzo Savona A quantum algorithm for the direct estimation of the steady state of open quantum systems *arXiv:2008.07133* — arXiv:2008.07133
- [433] András Gilyén, Yuan Su, Guang Hao Low, and Nathan Wiebe Quantum singular value transformation and beyond: exponential improvements for quantum matrix arithmetics *Proceedings of STOC 2019*, pg. 193-204 — arXiv:1806.01838
- [457] Chi-Fang Chen, Michael J. Kastoryano, Fernando G.S.L. Brandão, András Gilyén Quantum Thermal State Preparation *arXiv:2303.18224*. — arXiv:2303.18224
- [463] Chi-Fang Chen, Alexander M. Dalzell, Mario Berta, Fernando G. S. L. Brandão, and Joel A. Tropp Sparse random Hamiltonians are quantumly easy *Physical Review X* 14(1):011014, 2024. — arXiv:2302.03394
- [491] Zoe Holmes, Gopikrishnan Muraleedharan, Rolando D. Somma, Yigit Subasi, and Burak Şahinoğlu Quantum algorithms from fluctuation theorems: Thermal-state preparation *Quantum*, 6:825, 2022. — arXiv:2203.08882
- [500] Chi-Fang Chen, Michael J. Kastoryano, and András Gilyén An efficient and exact noncommutative quantum Gibbs sampler *arXiv:2311.09207*, 2023. — arXiv:2311.09207
- [502] Jiaqing Jiang and Sandy Irani Quantum Metropolis Sampling via Weak Measurement *arXiv:2406.16023*, 2024. — arXiv:2406.16023
- [533] Mario Motta, Chong Sun, Adrian Teck Keng Tan, Matthew J. O' Rourke, Erika Ye, Austin J. Minnich, Fernando G. S. L. Brandao, and Garnet Kin-Lic Chan Determining eigenstates and thermal states on a quantum computer using quantum imaginary time evolution *Nature Physics* 16, 205-210, 2020. — arXiv:1901.07653
