---
name: "Polynomial interpolation"
slug: "polynomial-interpolation"
category: "Oracular Algorithms"
speedup: "Varies"
summary: "有限域上多项式插值(求系数),量子查询复杂度依情形优于经典。"
quspect: "sandbox"
aliases: ["多项式插值", "有限域插值", "polynomial interpolation"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Polynomial interpolation

> 有限域上多项式插值(求系数),量子查询复杂度依情形优于经典。

Let $ p(x) = a_d x^d + \ldots + a_1 x + a_0 $ be a polynomial over the finite field $ \mathrm{GF}(q) $. One is given access to an oracle that, given $ x \in \mathrm{GF}(q) $, returns $ p(x) $. The polynomial reconstruction problem is, by making queries to the oracle, to determine the coefficients $ a_d,\ldots,a_0 $. Classically, $ d + 1 $ queries are necessary and sufficient. (In some sources use the term reconstruction instead of interpolation for this problem.) Quantumly, $ d/2 + 1/2 $ queries are necessary and $ d/2 + 1 $ queries are sufficient [360,361]. For multivariate polynomials of degree *d* in *n* variables the interpolation problem has classical query complexity $ \binom{n+d}{d} $. As shown in [387], the quantum query complexity is $ O \left( \frac{1}{n+1} \binom{n+d}{d} \right) $ over $ \mathbb{R} $ and $ \mathbb{C} $ and it is $ O \left( \frac{d}{n+d} \binom{n+d}{d} \right) $ over $ \mathbb{F}_q $ for sufficiently large *q*. Quantum algorithms have also been discovered for the case that the oracle returns $ \chi(f(x)) $ where $ \chi $ is a quadratic character of $ \mathrm{GF}(q) $ [390], and the case where the oracle returns $ f(x)^e $ [392]. These generalize the hidden shift algorithm of [89] and achieve an exponential speedup over classical computation. A quantum algorithm for reconstructing rational functions over finite fields given noisy and incomplete oracle access to the function values is given in [391].

## References cited by this entry

- [89] Wim van Dam, Sean Hallgren, and Lawrence Ip Quantum algorithms for some hidden shift problems. *SIAM Journal on Computing*, 36(3):763-778, 2006. — arXiv:quant-ph/0211140
- [360] Dan Boneh and Mark Zhandry Quantum-secure message authentication codes In *Proceedings of Eurocrypt*, pg. 592-608, 2013.
- [361] A. M. Childs, W. van Dam, S-H Hung, and I. E. Shparlinski Optimal quantum algorithm for polynomial interpolation In *Proceedings of the 43rd International Colloquium on Automata, Languages, and Programming (ICALP)*, pg. 16:1-16:13, 2016. — arXiv:1509.09271
- [387] Jianxin Chen, Andrew M. Childs, and Shih-Han Hung Quantum algorithm for multivariate polynomial interpolation *Proceedings of the Royal Society A*, 474:20170480, 2017. arXiv:1701.03990 — arXiv:1701.03990
- [390] Alexander Russell and Igor E. Shparlinski Classical and quantum function reconstruction via character evaluation *Journal of Complexity*, 20:404-422, 2004.
- [391] Sean Hallgren, Alexander Russell, and Igor Shparlinski Quantum noisy rational function reconstruction *Proceedings of COCOON 2005*, pg. 420-429.
- [392] G. Ivanyos, M. Karpinski, M. Santha, N. Saxena, and I. Shparlinski Polynomial interpolation and identity testing from high powers over finite fields *Algorithmica*, 80:560-575, 2017.
