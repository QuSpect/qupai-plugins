---
name: "Zeta Functions"
slug: "zeta-functions"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "估计有限域上曲线的 zeta 函数,超多项式加速;深层数论问题。"
quspect: "large"
aliases: ["zeta函数", "曲线zeta", "数论zeta"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Zeta Functions

> 估计有限域上曲线的 zeta 函数,超多项式加速;深层数论问题。

Let *f*(*x*,*y*) be a degree-*d* polynomial over a finite field $ \mathbb{F}_p $. Let $ N_r $ be the number of projective solutions to *f*(*x*,*y*) = 0 over the extension field $ \mathbb{F}_{p^r} $. The zeta function for *f* is defined to be $ Z_f(T) = \exp \left( \sum_{r=1}^\infty \frac{N_r}{r} T^r \right) $. Remarkably, $ Z_f(T) $ always has the form $ Z_f(T) = \frac{Q_f(T)}{(1-pT)(1-T)} $ where $ Q_f(T) $ is a polynomial of degree 2*g* and $g = \frac{1}{2} (d-1)(d-2) $ is called the genus of *f*. Given $ Z_f(T) $ one can easily compute the number of zeros of *f* over any extension field $ \mathbb{F}_{p^r} $. One can similarly define the zeta function when the original field over which *f* is defined does not have prime order. As shown by Kedlaya [64], quantum computers can determine the zeta function of a genus *g* curve over a finite field $ \mathbb{F}_{p^r} $ in $ \mathrm{poly}(\log p, r, g) $ time. The fastest known classical algorithms are all exponential in either log(*p*) or *g*. In a different, but somewhat related context, van Dam has conjectured that due to a connection between the zeros of *Riemann* zeta functions and the eigenvalues of certain quantum operators, quantum computers might be able to efficiently approximate the number of solutions to equations over finite fields [87].

## References cited by this entry

- [64] Kiran S. Kedlaya Quantum computation of zeta functions of curves. *Computational Complexity*, 15:1-19, 2006. — arXiv:math/0411623
- [87] Wim van Dam Quantum computing and zeros of zeta functions. *arXiv:quant-ph/0405081*, 2004. — arXiv:quant-ph/0405081
