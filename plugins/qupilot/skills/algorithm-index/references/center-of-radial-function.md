---
name: "Center of Radial Function"
slug: "center-of-radial-function"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "求径向(球对称)函数的中心,量子有多项式加速。"
quspect: "large"
aliases: ["径向函数中心", "球对称函数", "radial function"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Center of Radial Function

> 求径向(球对称)函数的中心,量子有多项式加速。

We are given an oracle that evaluates a function *f* from $ \mathbb{R}^d $ to some arbitrary set *S*, where *f* is spherically symmetric. We wish to locate the center of symmetry, up to some precision. (For simplicity, let the precision be fixed.) In [110], Liu gives a quantum algorithm, based on a curvelet transform, that solves this problem using a constant number of quantum queries independent of *d*. This constitutes a polynomial speedup over the classical lower bound, which is $ \Omega(d) $ queries. The algorithm works when the function *f* fluctuates on sufficiently small scales, *e.g.*, when the level sets of *f* are sufficiently thin spherical shells. The quantum algorithm is shown to work in an idealized continuous model, and nonrigorous arguments suggest that discretization effects should be small.

## References cited by this entry

- [110] Yi-Kai Liu Quantum algorithms using the curvelet transform. *Proceedings of STOC 2009*, pg. 391-400. — arXiv:0810.4968
