---
name: "Counterfeit Coins"
slug: "counterfeit-coins"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "用天平找出假币(称重 oracle),量子对经典称重次数有多项式加速。"
quspect: "tool"
aliases: ["假币问题", "称假币", "counterfeit coins", "天平称重"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Counterfeit Coins

> 用天平找出假币(称重 oracle),量子对经典称重次数有多项式加速。

Suppose we are given *N* coins, *k* of which are counterfeit. The real coins are all of equal weight, and the counterfeit coins are all of some other equal weight. We have a pan balance and can compare the weight of any pair of subsets of the coins. Classically, we need $ \Omega(k \log(N/k)) $ weighings to identify all of the counterfeit coins. We can introduce an oracle such that given a pair of subsets of the coins of equal cardinality, it outputs one bit indicating balanced or unbalanced. Building on previous work by Terhal and Smolin [137], Iwama *et al.* have shown [136] that on a quantum computer, one can identify all of the counterfeit coins using $ O(k^{1/4}) $ queries. The core techniques behind the quantum speedup are amplitude amplification and the Bernstein-Vazirani algorithm.

## References cited by this entry

- [136] Kazuo Iwama, Harumichi Nishimura, Rudy Raymond, and Junichi Teruyama Quantum Counterfeit Coin Problems. In *Proceedings of 21st International Symposium on Algorithms and Computation (ISAAC2010)*, LNCS 6506, pp.73-84, 2010. — arXiv:1009.0416
- [137] Barbara Terhal and John Smolin Single quantum querying of a database. *Physical Review A* 58:1822, 1998. — arXiv:quant-ph/9705041
