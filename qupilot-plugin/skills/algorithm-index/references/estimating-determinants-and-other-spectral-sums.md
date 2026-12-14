---
name: "Estimating Determinants and Other Spectral Sums"
slug: "estimating-determinants-and-other-spectral-sums"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Superpolynomial"
summary: "估计矩阵行列式与谱和(迹函数),超多项式加速。"
quspect: "sandbox"
aliases: ["行列式估计", "谱和", "迹估计", "spectral sums"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Estimating Determinants and Other Spectral Sums

> 估计矩阵行列式与谱和(迹函数),超多项式加速。

Let *A* be a matrix of dimension $ 2^n \times 2^n $. Suppose *A* is Hermitian and has only poly(*n*) nonzero entries per row. Given an oracle for these nonzero entries, the unitary $ e^{-i A t} $ can be approximated by a quantum circuit with only poly(*n,t*) gates using standard techniques for Hamiltonian simulation. Through the use of such unitary time evolutions, Kitaev's phase estimation algorithm allows an approximate measurement in the eigenbasis of *A*. If we apply such a measurement to the maximally mixed state, we will sample uniformly from the eigenvalues of *A*. Such samples can be used for Monte Carlo estimations of spectral sums, that is, sums of the form $ \sum_{i=1}^{2^n} f(\lambda_i) $ where *f* is a function of interest and $\lambda_1, \ldots, \lambda_{2^n} $ are the eigenvalues of *A*. In particular, taking $ f(\lambda) = \log (\lambda) $ one can express the logarithm of the determinant of *A* as a spectral sum. Computing such a sum classically has worst case computational cost that is exponential in $ n $. Thus the above method using phase estimation on maximally mixed states, proposed in [527], constitutes a superpolynomial quantum speedup. Further exposition and analysis of this method was later given in [528].

## References cited by this entry

- [527] Alessandro Luongo and Changpeng Shao Quantum algorithms for spectral sums *arXiv:2011.06475*, 2020. — arXiv:2011.06475
- [528] Vittorio Giovannetti, Seth Lloyd, and Lorenzo Maccone A quantum algorithm for estimating the determinant *arXiv:2504.11049*, 2025. — arXiv:2504.11049
