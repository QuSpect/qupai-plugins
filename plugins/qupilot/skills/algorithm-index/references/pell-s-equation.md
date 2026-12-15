---
name: "Pell's Equation"
slug: "pell-s-equation"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "求解佩尔方程 x²-dy²=1,归约到实二次域的隐子群,超多项式加速。"
quspect: "large"
aliases: ["佩尔方程", "Pell方程", "二次型方程"]
related: ["abelian-hidden-subgroup"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Pell's Equation

> 求解佩尔方程 x²-dy²=1,归约到实二次域的隐子群,超多项式加速。

Given a positive nonsquare integer *d*, Pell's equation is $ x^2 - d y^2 = 1 $. For any such *d* there are infinitely many pairs of integers (*x,y*) solving this equation. Let $ (x_1,y_1) $ be the pair that minimizes $ x+y\sqrt{d} $. If *d* is an *n*-bit integer (*i.e.* $ 0 \leq d \lt 2^n $ ), $ (x_1,y_1) $ may in general require exponentially many bits to write down. Thus it is in general impossible to find $ (x_1,y_1) $ in polynomial time. Let $ R = \log(x_1+y_1 \sqrt{d}) $. $ \lfloor R \rceil $ uniquely identifies $ (x_1,y_1) $. As shown by Hallgren [49], given a *n*-bit number *d*, a quantum computer can find $ \lfloor R \rceil $ in poly(*n*) time. No polynomial time classical algorithm for this problem is known. Factoring reduces to this problem. This algorithm breaks the Buchman-Williams cryptosystem. See also Abelian hidden subgroup.

## References cited by this entry

- [49] Sean Hallgren Polynomial-time quantum algorithms for Pell's equation and the principal ideal problem. In *Proceedings of the 34th ACM Symposium on Theory of Computing*, 2002.
