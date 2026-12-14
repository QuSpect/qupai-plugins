---
name: "Gradient Estimation and Learning Polynomials"
slug: "gradient-estimation-and-learning-polynomials"
category: "Optimization, Numerics, and Machine Learning"
speedup: "Polynomial"
summary: "一次查询估计 d 维梯度(Jordan 算法),对经典的 d 次查询有多项式加速。"
quspect: "partial"
aliases: ["梯度估计", "多项式学习", "Jordan算法", "量子梯度"]
related: ["convex-optimization"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Gradient Estimation and Learning Polynomials

> 一次查询估计 d 维梯度(Jordan 算法),对经典的 d 次查询有多项式加速。

Suppose we are given a oracle for computing some smooth function $ f:\mathbb{R}^d \to \mathbb{R} $ to precision $ \pm \epsilon $. The task is to estimate $ \nabla f $ at some specified point $ \mathbf{x}_0 \in \mathbb{R}^d $. As shown in [61], a quantum computer can achieve this using one query, whereas a classical computer needs at least *d+1* queries. In [436] the dependence on $ \epsilon $ was rigorously analyzed and quadratically improved relative to [61]. Analyses of the dependence on the smoothness of *f* are given in [437,438]. Extension to complex-valued *f* and an alternative method for improving $ \epsilon $-dependence are given in [439]. In [20], Bulger suggested potential applications for optimization problems. As shown in appendix D of [62], a quantum computer can use the gradient
algorithm to find the minimum of a quadratic form in *d* dimensions using *O(d)* queries, whereas, as shown in [94], a classical computer needs at least $ \Omega(d^2) $ queries. The quantum algorithm of [62] can also extract all $ d^2 $ matrix elements of the quadratic form using *O(d)* queries, and more generally, all $ d^n $ *n*th derivatives of a smooth function of *d* variables in $ O(d^{n-1}) $ queries. See also: convex optimization.

## 在本产品中搭建(部分可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [20] David Bulger Quantum basin hopping with gradient-based local optimisation. *arXiv:quant-ph/0507193*, 2005. — arXiv:quant-ph/0507193
- [61] Stephen P. Jordan Fast quantum algorithm for numerical gradient estimation. *Physical Review Letters*, 95:050501, 2005. — arXiv:quant-ph/0405146
- [62] Stephen P. Jordan *Quantum Computation Beyond the Circuit Model*. PhD thesis, Massachusetts Institute of Technology, 2008. — arXiv:0809.2307
- [94] Andrew Yao On computing the minima of quadratic forms. In *Proceedings of the 7th ACM Symposium on Theory of Computing*, pages 23-26, 1975.
- [436] András Gilyén, Srininvasan Arunachalam, and Nathan Wiebe Optimizing quantum optimization algorithms via faster quantum gradient computation *Proceedings SODA 2019*, pp. 1425-1444 — arXiv:1711.00465
- [437] Arjan Cornelissen Quantum gradient estimation of Gevrey functions *arXiv:1909.13528*, 2019. — arXiv:1909.13528
- [438] Pan Gao, Keren Li, Shijie Wei, Jiancun Gao, and Guilu Long Quantum gradient algorithm for general polynomials *Physical Review A* 103:042403, 2021. — arXiv:2004.11086
- [439] Yuxin Zhang and Changpeng Shao Quantum spectral method for gradient and Hessian estimation *arXiv:2407.03833*, 2024. — arXiv:2407.03833
