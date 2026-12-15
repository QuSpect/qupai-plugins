---
name: "Hidden Shift"
slug: "hidden-shift"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "求两函数间的隐藏移位量,对某些函数类有超多项式加速。"
quspect: "tool"
aliases: ["隐藏移位", "隐移位问题", "hidden shift"]
implementations:
  - "Classiq https://short.classiq.io/hidden_shift"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/hidden_shift_algorithm.py"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Hidden Shift

> 求两函数间的隐藏移位量,对某些函数类有超多项式加速。

We are given oracle access to some function *f* on $ \mathbb{Z}_N $. We know that *f(x) = g(x+s)* where *g* is a known function and *s* is an unknown shift. The hidden shift problem is to find *s*. By reduction from Grover's problem it is clear that at least $ \sqrt{N} $ queries are necessary to solve hidden shift in general. However, certain special cases of the hidden shift problem are solvable on quantum computers using *O(1)* queries. In particular, van Dam *et al.* showed that this can be done if *f* is a multiplicative character of a finite ring or field [89]. The previously discovered shifted Legendre symbol algorithm [88,86] is subsumed as a special case of this, because the Legendre symbol $ \left(\frac{x}{p} \right) $ is a multiplicative character of $ \mathbb{F}_p $. No classical algorithm running in time *O*(polylog(*N*)) is known for these problems. Furthermore, the quantum algorithm for the shifted Legendre symbol problem would break a certain cryptographic pseudorandom generator given the ability to make quantum queries to the generator [89]. A quantum speedup for hidden shift problems of difference sets is given in [312], and this also subsumes the Legendre symbol problem as a special case. Roetteler has found exponential quantum speedups for finding hidden shifts of certain nonlinear Boolean functions [105,130]. Building on this work, Gavinsky, Roetteler, and Roland have shown [142] that the hidden shift problem on random boolean functions $ f:\mathbb{Z}_2^n \to \mathbb{Z}_2 $ has *O(n)* average case quantum complexity, whereas the classical query complexity is $ \Omega(2^{n/2}) $. The results in [143], though they are phrased in terms of the hidden subgroup problem for the dihedral group, imply that the quantum *query* complexity of the hidden shift problem for an injective function on $ \mathbb{Z}_N $ is *O*(log *n*), whereas the classical query complexity is $ \Theta(\sqrt{N}) $. However, the best known quantum *circuit* complexity for injective hidden shift on $ \mathbb{Z}_N $ is $ O(2^{C \sqrt{\log N}}) $, achieved by Kuperberg's sieve algorithm [66]. A recent result, building upon [408, 43], achieves exponential quantum speedups for some generalizations of the Hidden shift problem including the *hidden multiple shift problem*, in which one has query access to $f_s(x) = f(x-hs) $ over some allowed range of *s* and one wishes to infer *h* [407].

## References cited by this entry

- [43] K. Friedl, G. Ivanyos, F. Magniez, M. Santha, and P. Sen Hidden translation and translating coset in quantum computing. *SIAM Journal on Computing* Vol. 43, pp. 1-24, 2014. Appeared earlier in *Proceedings of the 35th ACM Symposium on Theory of Computing*, pages 1-9, 2003. — arXiv:quant-ph/0211091
- [66] Greg Kuperberg A subexponential-time quantum algorithm for the dihedral hidden subgroup problem. *SIAM Journal on Computing*, 35(1):170-188, 2005. — arXiv:quant-ph/0302112
- [86] Wim van Dam Quantum algorithms for weighing matrices and quadratic residues. *Algorithmica*, 34(4):413-428, 2002. — arXiv:quant-ph/0008059
- [88] Wim van Dam and Sean Hallgren Efficient quantum algorithms for shifted quadratic character problems. *arXiv:quant-ph/0011067*, 2000. — arXiv:quant-ph/0011067
- [89] Wim van Dam, Sean Hallgren, and Lawrence Ip Quantum algorithms for some hidden shift problems. *SIAM Journal on Computing*, 36(3):763-778, 2006. — arXiv:quant-ph/0211140
- [105] Martin Roetteler Quantum algorithms for highly non-linear Boolean functions. *Proceedings of SODA 2010* — arXiv:0811.3208
- [130] Martin Rötteler Quantum algorithms to solve the hidden shift problem for quadratics and for functions of large Gowers norm. In *Proceedings of MFCS 2009*, pg 663-674. — arXiv:0911.4724
- [142] Dmitry Gavinsky, Martin Roetteler, and Jérémy Roland Quantum algorithm for the Boolean hidden shift problem. In *Proceedings of the 17th annual international conference on Computing and combinatorics (COCOON '11)*, 2011. — arXiv:1103.3017
- [143] Mark Ettinger and Peter Høyer On quantum algorithms for noncommutative hidden subgroups. *Advances in Applied Mathematics*, Vol. 25, No. 3, pg. 239-251, 2000. — arXiv:quant-ph/9807029
- [312] Martin Roetteler Quantum algorithms for abelian difference sets and applications to dihedral hidden subgroups *arXiv:1608.02005*, 2016. — arXiv:1608.02005
- [407] Gábor Ivanyos, Anupam Prakash, and Miklos Santha On learning linear functions from subset and its applications in quantum computing *26th Annual European Symposium on Algorithms (ESA 2018)*, LIPIcs volume 112, 2018. — arXiv:1806.09660
- [408] Gábor Ivanyos On solving systems of random linear disequations *Quantum Information and Computation*, 8(6):579-594, 2008. — arXiv:0704.2988
