---
name: "Primality Proving"
slug: "primality-proving"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Polynomial"
summary: "为 n 位数给出素性证明;量子相对经典有多项式加速。"
quspect: "sandbox"
aliases: ["素性证明", "判素数", "质数证明"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Primality Proving

> 为 n 位数给出素性证明;量子相对经典有多项式加速。

Given an *n*-bit number, return a proof of its primality. The fastest classical algorithms are AKS, the best versions of which [393, 394] have essentially-quartic complexity, and ECPP, where the heuristic complexity of the fastest version [395] is also essentially quartic. The fastest known quantum algorithm for this problem is the method of Donis-Vela and Garcia-Escartin [396], with complexity $ O(n^2 (\log \ n)^3 \log \ \log \ n) $. This improves upon a prior factoring-based quantum algorithm for primality proving [397] that has complexity $ O(n^3 \log \ n \ \log \ \log \ n) $. A recent result of Harvey and Van Der Hoeven [398] can be used to improve the complexity of the factoring-based quantum algorithm for primality proving to $ O(n^3 \log n) $ and it may be possible to similarly reduce the complexity of the Donis-Vela-Garcia-Escartin algorithm to $ O(n^2 (\log \ n)^3) $ [399].

## References cited by this entry

- [393] Qi Cheng Primality Proving via One Round in ECPP and One Iteration in AKS *Journal of Cryptology*, Volume 20, Issue 3, pg. 375-387, July 2007.
- [394] Daniel J. Bernstein Proving primality in essentially quartic random time *Mathematics of Computation*, Vol. 76, pg. 389-403, 2007.
- [395] F. Morain Implementing the asymptotically fast version of the elliptic curve primality proving algorithm *Mathematics of Computation*, Vol. 76, pg. 493-505, 2007.
- [396] Alvaro Donis-Vela and Juan Carlos Garcia-Escartin A quantum primality test with order finding *arXiv:1711.02616*, 2017. — arXiv:1711.02616
- [397] H. F. Chau and H.-K. Lo Primality test via quantum factorization *International Journal of Modern Physics C*, Vol. 8, No. 2, pg. 131-138, 1997. — arXiv:quant-ph/9508005
- [398] David Harvey and Joris Van Der Hoeven Integer multiplication in time $ O(n \log \ n) $ *hal-02070778*, 2019.
- [399] Charles Greathouse *personal communication*, 2019.
