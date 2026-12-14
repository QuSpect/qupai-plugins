---
name: "Gauss Sums"
slug: "gauss-sums"
category: "Algebraic and Number Theoretic Algorithms"
speedup: "Superpolynomial"
summary: "估计有限域上的高斯和,超多项式加速;与数论深层结构相关。"
quspect: "sandbox"
aliases: ["高斯和", "Gauss sum"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Gauss Sums

> 估计有限域上的高斯和,超多项式加速;与数论深层结构相关。

Let $ \mathbb{F}_q $ be a finite field. The elements other than zero of $ \mathbb{F}_q $ form a group $ \mathbb{F}_q^\times $ under multiplication, and the elements of $ \mathbb{F}_q $ form an (Abelian but not necessarily cyclic) group $ \mathbb{F}_q^+ $ under addition. We can choose some character $ \chi^\times $ of $ \mathbb{F}_q^\times $ and some character $ \chi^+ $ of $ \mathbb{F}_q^+ $. The corresponding Gauss sum is the inner product of these characters: $ \sum_{x \neq 0 \in \mathbb{F}_q} \chi^+(x) \chi^\times(x) $ As shown by van Dam and Seroussi [90], Gauss sums can be estimated to polynomial precision on a quantum computer in polynomial time. Although a finite ring does not form a group under multiplication, its set of units does. Choosing a representation for the additive group of the ring, and choosing a representation for the multiplicative group of its units, one can obtain a Gauss sum over the units of a finite ring. These can also be estimated to polynomial precision on a quantum computer in polynomial time [90]. No polynomial time classical algorithm for estimating Gauss sums is known. Discrete log reduces to Gauss sum estimation [90]. Certain partition functions of the Potts model can be computed by a polynomial-time quantum algorithm related to Gauss sum estimation [47].

## References cited by this entry

- [47] Joseph Geraci and Daniel A. Lidar On the exact evaluation of certain instances of the Potts partition function by quantum computers. *Comm. Math. Phys.* Vol. 279, pg. 735, 2008. — arXiv:quant-ph/0703023
- [90] Wim van Dam and Gadiel Seroussi Efficient quantum algorithms for estimating Gauss sums. *arXiv:quant-ph/0207131*, 2002. — arXiv:quant-ph/0207131
