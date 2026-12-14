---
name: "Tensor Principal Component Analysis"
slug: "tensor-principal-component-analysis"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial (quartic)"
summary: "张量主成分分析,量子对经典有四次方(quartic)加速。"
quspect: "large"
aliases: ["张量PCA", "张量主成分", "tensor PCA"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Tensor Principal Component Analysis

> 张量主成分分析,量子对经典有四次方(quartic)加速。

In [424] a quantum algorithm is given for an idealized problem motivated by machine learning applications on high-dimensional data sets. Consider $T = \lambda v_{\mathrm{sig}}^{\otimes p} + G $ where *G* is a *p*-index tensor of Gaussian random variables, symmetrized over all permutations of indices, and $v_{\mathrm{sig}}$ is an *N*-dimensional vector of magnitude $\sqrt{N}$. The task is to recover $v_{\mathrm{sig}}$. Consider $ \lambda = \alpha N^{-p/4}$. The best classical algorithms succeed when $ \alpha \gg 1$ and have time and space complexity that scale exponentially in $ \alpha^{-1}$. The quantum algorithm of [424] solves this problem in polynomial space and with runtime scaling quartically better in $ \alpha^{-1} $ than the classical spectral algorithm. The quantum algorithm works by encoding the problem into the eigenspectrum of a many-body Hamiltonian and applying phase estimation together with amplitude amplification.

## References cited by this entry

- [424] Matthew B. Hastings Classical and Quantum Algorithms for Tensor Principal Component Analysis *Quantum* 4:237, 2020. — arXiv:1907.12724
