---
name: "Simulated Annealing"
slug: "simulated-annealing"
category: "Approximation and Simulation Algorithms"
speedup: "Polynomial"
summary: "量子游走(Szegedy)加速的模拟退火/马尔可夫链混合,对经典退火采样有多项式加速;solve_qubo/solve_ising 是经典模拟退火,只作对照,量子版要在本地环境模拟。"
quspect: "sandbox"
aliases: ["模拟退火", "量子模拟退火", "退火加速", "马尔可夫链加速", "Szegedy", "量子游走退火"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Simulated Annealing

> 量子游走(Szegedy)加速的模拟退火/马尔可夫链混合,对经典退火采样有多项式加速;solve_qubo/solve_ising 是经典模拟退火,只作对照,量子版要在本地环境模拟。

In simulated annealing, one has a series of Markov chains defined by stochastic matrices $ M_1, M_2,\ldots,M_n $. These are slowly varying in the sense that their limiting distributions $ pi_1, \pi_2, \ldots, \pi_n $ satisfy $ |\pi_{t+1} -\pi_t| \lt \epsilon $ for some small $ \epsilon $. These distributions can often be thought of as thermal distributions at successively lower temperatures. If $ \pi_1 $ can be easily prepared, then by applying this series of Markov chains one can sample from $ \pi_n $. Typically, one wishes for $ \pi_n $ to be a distribution over good solutions to some optimization problem. Let $ \delta_i $ be the gap between the largest and second largest eigenvalues of $ M_i $. Let $ \delta = \min_i \delta_i $. The run time of this classical algorithm is proportional to $ 1/\delta $. Building upon results of Szegedy [135,85], Somma *et al.* have shown [84, 177] that quantum computers can sample from $ \pi_n $ with a runtime proportional to $ 1/\sqrt{\delta} $. Additional methods by which classical Markov chain Monte Carlo algorithms can be sped up using quantum walks are given in [265].

## References cited by this entry

- [84] R. D. Somma, S. Boixo, and H. Barnum Quantum simulated annealing. *arXiv:0712.1008*, 2007. — arXiv:0712.1008
- [85] M. Szegedy Quantum speed-up of Markov chain based algorithms. In *Proceedings of the 45th IEEE Symposium on Foundations of Computer Science*, pg. 32, 2004.
- [135] Mario Szegedy Spectra of Quantized Walks and a $ \sqrt{\delta \epsilon} $ rule. *arXiv:quant-ph/0401053*, 2004. — arXiv:quant-ph/0401053
- [177] R. D. Somma, S. Boixo, H. Barnum, and E. Knill Quantum simulations of classical annealing. *Physical Review Letters* 101:130504, 2008. — arXiv:0804.1571
- [265] Ashley Montanaro Quantum speedup of Monte Carlo methods *arXiv:1504.06987*, 2015. — arXiv:1504.06987
