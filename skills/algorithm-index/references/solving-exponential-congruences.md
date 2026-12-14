---
name: "Solving Exponential Congruences"
slug: "solving-exponential-congruences"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Polynomial"
summary: "求解有限域上的指数同余方程,量子有多项式加速。"
quspect: "large"
aliases: ["指数同余", "求解同余方程", "exponential congruences"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Solving Exponential Congruences

> 求解有限域上的指数同余方程,量子有多项式加速。

We are given $ a,b,c,f,g \in \mathbb{F}_q $. We must find integers $x,y$ such that $ a f^x + b g^y = c $. As shown in [111], quantum computers can solve this problem in $ \widetilde{O}(q^{3/8}) $ time whereas the best classical algorithm requires $ \widetilde{O}(q^{9/8}) $ time. The quantum algorithm of [111] is based on the quantum algorithms for discrete logarithms and searching.

## References cited by this entry

- [111] Wim van Dam and Igor Shparlinski Classical and quantum algorithms for exponential congruences. *Proceedings of TQC 2008*, pg. 1-10. — arXiv:0804.1109
