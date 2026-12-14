---
name: "Simulating Quantum Hamiltonian Dynamics"
slug: "simulating-quantum-hamiltonian-dynamics"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "量子系统时间演化 e^{-iHt} 的模拟,量子计算最初的动机;Trotter/qDRIFT 等方法。"
quspect: "partial"
aliases: ["哈密顿量模拟", "哈密顿演化", "量子模拟", "时间演化", "Trotter", "数字量子模拟"]
implementations:
  - "Classiq (Hamiltonian) https://short.classiq.io/simulation"
  - "Classiq (Thermal) https://short.classiq.io/thermal_state_preparation"
  - "PennyLane https://pennylane.ai/codebook/hamiltonian-simulation"
  - "Qrisp https://qrisp.eu/general/tutorial/H2.html#ham-sim-fundamentals"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Simulating Quantum Hamiltonian Dynamics

> 量子系统时间演化 e^{-iHt} 的模拟,量子计算最初的动机;Trotter/qDRIFT 等方法。

The exponential complexity of classically simulating quantum systems led Feynman to first propose that quantum computers might outperform classical computers on certain tasks [40]. It is now believed that for any physically realistic Hamiltonian *H* on *n* degrees of freedom, the corresponding time evolution operator $ e^{-i H t} $ can be implemented using poly(*n,t*) gates. Unless BPP=BQP, this problem is not solvable in general on a classical computer in polynomial time. Many techniques for quantum simulation have been developed in the abstract for general classes of Hamiltonians. Specifically, [95,92,372,278] consider *n*-body first-quantized Hamiltonians consisting of a kinetic term $ \sum_{i=1}^n \nabla_i^2 $ plus a potential term $ V(\mathbf{x}_1,\ldots,\mathbf{x}_n) $. The works [5,25,12,205,211,245,294,295] consider general sparse Hamiltonians. The works [170,244,382] consider Hamiltonians expressible as a linear combination of efficiently implementable unitary operators. Some works, such as [293,470,496], consider the problem of simulating Hamiltonians $H = \sum_j H_j $, where each $e^{i H_j t} $ is efficiently implementable, while remaining indifferent to the nature of the implementation. The works [468,469,467,466] consider the problems that arise in simulating time-dependent Hamiltonians. The works [478,479] show that geometrically local Hamiltonians on lattices of fixed dimension can be simulated more efficiently than general Hamiltonians. Specifically, they show that the quantum runtime in this case is essentially linear in the spacetime volume of the process being simulated. A related result on the efficiency implications of approximate locality in systems of interacting Bosons is given in [480]. If the state being simulated is low energy then the operator norm of the Hamiltonian yields only a loose upper bound on Trotter error; tighter upper bounds in this case are given in [481,482,483]. Other works consider specific physical settings, such as chemical dynamics [63,68,227,310,375], condensed matter physics [1,99, 145], relativistic quantum mechanics (the Dirac and Klein-Gordon equations) [367,369,370,371], open quantum systems [376, 377,378,379,458,499,501,503,504,505,506,507], quantum field theory [107,166,228,229,230,368,484], and conformal field theory [495].

## 在本产品中搭建(部分可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [1] Daniel S. Abrams and Seth Lloyd Simulation of many-body Fermi systems on a universal quantum computer. *Physical Review Letters*, 79(13):2586-2589, 1997. — arXiv:quant-ph/9703054
- [5] Dorit Aharonov and Amnon Ta-Shma Adiabatic quantum state generation and statistical zero knowledge. In *Proceedings of the 35th ACM Symposium on Theory of Computing*, 2003. — arXiv:quant-ph/0301023
- [12] D.W. Berry, G. Ahokas, R. Cleve, and B. C. Sanders Efficient quantum algorithms for simulating sparse Hamiltonians. *Communications in Mathematical Physics*, 270(2):359-371, 2007. — arXiv:quant-ph/0508139
- [25] Andrew M. Childs *Quantum information processing in continuous time*. PhD thesis, MIT, 2004.
- [40] Richard P. Feynman Simulating physics with computers. *International Journal of Theoretical Physics*, 21(6/7):467-488, 1982.
- [63] Ivan Kassal, Stephen P. Jordan, Peter J. Love, Masoud Mohseni, and Alán Aspuru-Guzik Quantum algorithms for the simulation of chemical dynamics. *Proc. Natl. Acad. Sci.* Vol. 105, pg. 18681, 2008. — arXiv:0801.2986
- [68] Daniel A. Lidar and Haobin Wang Calculating the thermal rate constant with exponential speedup on a quantum computer. *Physical Review E*, 59(2):2429-2438, 1999. — arXiv:quant-ph/9807009
- [92] Stephen Wiesner Simulations of many-body quantum systems by a quantum computer. *arXiv:quant-ph/9603028*, 1996. — arXiv:quant-ph/9603028
- [95] Christof Zalka Efficient simulation of quantum systems by quantum computers. *Proceedings of the Royal Society of London Series A*, 454:313, 1996. — arXiv:quant-ph/9603026
- [99] L.-A. Wu, M.S. Byrd, and D. A. Lidar Polynomial-Time Simulation of Pairing Models on a Quantum Computer. *Physical Review Letters*, 89(6):057904, 2002. — arXiv:quant-ph/0108110
- [107] Tim Byrnes and Yoshihisa Yamamoto Simulating lattice gauge theories on a quantum computer. *Physical Review A*, 73, 022328, 2006. — arXiv:quant-ph/0510027
- [145] G. Ortiz, J.E. Gubernatis, E. Knill, and R. Laflamme Quantum algorithms for Fermionic simulations. *Physical Review A* 64: 022319, 2001. — arXiv:cond-mat/0012334
- [166] Stephen Jordan, Keith Lee, and John Preskill Quantum algorithms for quantum field theories. *Science*, Vol. 336, pg. 1130-1133, 2012. — arXiv:1111.3633
- [170] Andrew Childs and Nathan Wiebe Hamiltonian simulation using linear combinations of unitary operations. *Quantum Information and Computation* 12, 901-924, 2012. — arXiv:1202.5822
- [205] D. W. Berry, R. Cleve, and R. D. Somma Exponential improvement in precision for Hamiltonian-evolution simulation. *arXiv:1308.5424*, 2013. — arXiv:1308.5424
- [211] Dominic W. Berry, Andrew M. Childs, Richard Cleve, Robin Kothari, and Rolando D. Somma Exponential improvement in precision for simulating sparse Hamiltonians *arXiv:1312.1414* — arXiv:1312.1414
- [227] Matthew B. Hastings, Dave Wecker, Bela Bauer, and Matthias Troyer Improving quantum algorithms for quantum chemistry *Quantum Information and Computation, 15(1/2):0001-0021, 2015.* — arXiv:1403.1539
- [228] Stephen P. Jordan, Keith S. M. Lee, and John Preskill Quantum simulation of scattering in scalar quantum field theories *Quantum Information and Computation, 14(11/12):1014-1080, 2014.* — arXiv:1112.4833
- [229] Stephen P. Jordan, Keith S. M. Lee, and John Preskill Quantum algorithms for fermionic quantum field theories *arXiv:1404.7115* — arXiv:1404.7115
- [230] Gavin K. Brennen, Peter Rohde, Barry C. Sanders, and Sukhi Singh Multi-scale quantum simulation of quantum field theory using wavelets *arXiv:1412.0750* — arXiv:1412.0750
- [244] Dominic W. Berry, Andrew M. Childs, Richard Cleve, Robin Kothari, and Rolando D. Somma Simulating Hamiltonian dynamics with a truncated Taylor series *arXiv:1412.4687*, 2014. — arXiv:1412.4687
- [245] Dominic W. Berry, Andrew M. Childs, and Robin Kothari Hamiltonian simulation with nearly optimal dependence on all parameters *arXiv:1501.01715*, 2015. — arXiv:1501.01715
- [278] Rolando D. Somma Quantum simulations of one dimensional quantum systems *arXiv:1503.06319*, 2015. — arXiv:1503.06319
- [293] Rolando D. Somma A Trotter-Suzuki approximation for Lie groups with applications to Hamiltonian simulation *arXiv:1512.03416*, 2015. — arXiv:1512.03416
- [294] Guang Hao Low and Isaac Chuang Optimal Hamiltonian simulation by quantum signal processing *arXiv:1606.02685*, 2016. — arXiv:1606.02685
- [295] Dominic W. Berry and Leonardo Novo Corrected quantum walk for optimal Hamiltonian simulation *arXiv:1606.03443*, 2016. — arXiv:1606.03443
- [310] Markus Reiher, Nathan Wiebe, Krysta M. Svore, Dave Wecker, and Matthias Troyer Elucidating reaction mechanisms on quantum computers *arXiv:1605.03590*, 2016. — arXiv:1605.03590
- [367] Francois Fillion-Gourdeau, Steve MacLean, and Raymond Laflamme Quantum algorithm for the solution of the Dirac equation *arXiv:1611.05484*, 2016. — arXiv:1611.05484
- [368] Ali Hamed Moosavian and Stephen Jordan Faster quantum algorithm to simulate Fermionic quantum field theory *arXiv:1711.04006*, 2017. — arXiv:1711.04006
- [369] Pedro C.S. Costa, Stephen Jordan, and Aaron Ostrander Quantum algorithm for simulating the wave equation *arXiv:1711.05394*, 2017. — arXiv:1711.05394
- [370] Jeffrey Yepez Highly covariant quantum lattice gas model of the Dirac equation *arXiv:1106.0739*, 2011. — arXiv:1711.05394
- [371] Jeffrey Yepez Quantum lattice gas model of Dirac particles in 1+1 dimensions *arXiv:1307.3595*, 2013. — arXiv:1307.3595
- [372] Bruce M. Boghosian and Washington Taylor Simulating quantum mechanics on a quantum computer *Physica D* 120:30-42, 1998. — arXiv:quant-ph/9701019
- [375] Kanav Setia and James D. Whitfield Bravyi-Kitaev superfast simulation of fermions on a quantum computer *arXiv:1712.00446*, 2017. — arXiv:1712.00446
- [376] Richard Cleve and Chunhao Wang Efficient quantum algorithms for simulating Lindblad evolution *arXiv:1612.09512*, 2016. — arXiv:1612.09512
- [377] M. Kliesch, T. Barthel, C. Gogolin, M. Kastoryano, and J. Eisert Dissipative quantum Church-Turing theorem *Physical Review Letters* 107(12):120501, 2011. — arXiv:1105.3986
- [378] A. M. Childs and T. Li Efficient simulation of sparse Markovian quantum dynamics *arXiv:1611.05543*, 2016. — arXiv:1611.05543
- [379] R. Di Candia, J. S. Pedernales, A. del Campo, E. Solano, and J. Casanova Quantum simulation of dissipative processes without reservoir engineering *Scientific Reports* 5:9981, 2015.
- [382] Guang Hao Low and Isaac Chuang Hamiltonian simulation by qubitization *arXiv:1610.06546*, 2016. — arXiv:1610.06546
- [458] Dong An, Jin-Peng Liu and Lin Lin Linear combination of Hamiltonian simulation for nonunitary dynamics with optimal state preparation cost *Physical Review Letters* 131(15):150603, 2023. — arXiv:2303.01029
- [466] Kaoru Mizuta and Keisuke Fujii Optimal Hamiltonian simulation for time-periodic systems *Quantum*, 7:962, 2023. — arXiv:2209.05048
- [467] Dominic W. Berry, Andrew M. Childs, Yuan Su, Xin Wang, and Nathan Wiebe Time-dependent Hamiltonian simulation with L1-norm scaling *Quantum*, 4:254, 2020. — arXiv:1906.07115
- [468] David Poulin, Angie Qarry, Rolando Somma, and Frank Verstraete Quantum simulation of time-dependent Hamiltonians and the convenient illusion of Hilbert space *Physical Review Letters*, 106(17):170501, 2011. — arXiv:1102.1360
- [469] Mária Kieferová, Artur Scherer, and Dominic W. Berry Simulating the dynamics of time-dependent Hamiltonians with a truncated Dyson series *Physical Review A*, 99(4):042314, 2019. — arXiv:1805.00582
- [470] Guang Hao Low and Nathan Wiebe Hamiltonian simulation in the interaction picture *arXiv:1805.00675*, 2018. — arXiv:1805.00675
- [478] Jeongwan Haah, Matthew B. Hastings, Robin Kothari, and Guang Hao Low Quantum algorithm for simulating real time evolution of lattice Hamiltonians *SIAM Journal on Computing*, 52(6):10.1137, 2018. — arXiv:1801.03922
- [479] Andrew M. Childs and Yuan Su Nearly optimal lattice simulation by product formulas *Physical Review Letters*, 123(5):050503, 2019. — arXiv:1901.00564
- [480] Tomotaka Kuwahara, Tan Van Vu, and Keiji Saito Effective light cone and digital quantum simulation of interacting bosons *Nature Communications*, 15:2520, 2024. — arXiv:2206.14736
- [481] Burak Şahinoğlu and Rolando D. Somma Hamiltonian simulation in the low-energy subspace *npj Quantum Information*, 7:119, 2021. — arXiv:2006.02660
- [482] Weiyuan Gong, Shuo Zhou3, and Tongyang Li Complexity of digital quantum simulation in the low-energy subspace: applications and a lower bound *Quantum*, 8:1409, 2024. — arXiv:2312.08867
- [483] Kasra Hejazi, Modjtaba Shokrian Zini, and Juan Miguel Arrazola Better bounds for low-energy product formulas *arXiv:2402.10362*, 2024. — arXiv:2402.10362
- [484] Yu Tong, Victor V. Albert, Jarrod R. McClean, John Preskill, and Yuan Su Provably accurate simulation of gauge theories and bosonic systems *Quantum*, 6:816, 2022. — arXiv:2110.06942
- [495] Tobias J. Osborne and Alexander Stottmeister Quantum simulation of conformal field theory *arXiv:2109.14214*, 2021. — arXiv:2109.14214
- [496] Changhao Yi and Elizabeth Crosson Spectral analysis of product formulas for quantum simulation *npj Quantum Information*, 8:38, 2022. — arXiv:2102.12655
- [499] Xiang Li, Su-Xiang Lyu, Yao Wang, Rui-Xue Xu, Xiao Zheng, and YiJing Yan Towards Quantum Simulation of Non-Markovian Open Quantum Dynamics: A Universal and Compact Theory *Physical Review A*, 110:03620, 2024. — arXiv:2401.17255
- [501] Peter L. Walters and Fei Wang Path integral quantum algorithm for simulating non-Markovian quantum dynamics in open quantum systems *Physical Review Research*, 6:013135, 2024.
- [503] Matthew Pocrnic, Dvira Segal, and Nathan Wiebe Quantum Simulation of Lindbladian Dynamics via Repeated Interactions *arXiv:2312.05371*, 2023. — arXiv:2312.05371
- [504] Mekena Metcalf, Emma Stone, Katherine Klymko, Alexander F Kemper, Mohan Sarovar, and Wibe A de Jong Quantum Markov chain Monte Carlo with digital dissipative dynamics on quantum computers *Quantum Science and Technology*, 7(2):025017, 2022.
- [505] Dhrumil Patel and Mark M. Wilde Wave Matrix Lindbladization I: Quantum Programs for Simulating Markovian Dynamics *Open Systems & Information Dynamics*, 30(2):2350010, 2023.
- [506] Dhrumil Patel and Mark M. Wilde Wave Matrix Lindbladization II: General Lindbladians, Linear Combinations, and Polynomials *Open Systems & Information Dynamics*, 30(2):2350014, 2023.
- [507] Xiantao Li and Chunhao Wang Succinct Description and Efficient Simulation of Non-Markovian Open Quantum Systems *Communications in Mathematical Physics*, 401:147-183, 2023.
