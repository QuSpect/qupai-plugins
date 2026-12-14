---
name: "Electrical Resistance"
slug: "electrical-resistance"
category: "Oracular Algorithms"
speedup: "Exponential"
summary: "估计图的有效电阻,量子游走给出指数级加速(特定图上)。"
quspect: "sandbox"
aliases: ["电阻估计", "有效电阻", "图电阻", "电网络"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Electrical Resistance

> 估计图的有效电阻,量子游走给出指数级加速(特定图上)。

We are given oracle access to a weighted graph of *n* vertices and maximum degree *d* whose edge weights are to be interpreted as electrical resistances. Our task is to compute the resistance between a chosen pair of vertices. Wang gave two quantum algorithms in [210] for this task that run in time $\mathrm{poly}( \log n, d, 1/\phi, 1/\epsilon) $, where $ \phi $ is the expansion of the graph, and the answer is to be given to within a factor of $ 1+\epsilon $. Known classical algorithms for this problem are polynomial in *n* rather than $ \log n $. One of Wang's algorithms is based on a novel use of quantum walks. The other is based on the quantum algorithm of [104] for solving linear systems of equations. The first quantum query complexity upper bounds for the electrical resistance problem in the adjacency query model are given in [280] using approximate span programs.

## References cited by this entry

- [104] Aram W. Harrow, Avinatan Hassidim, and Seth Lloyd Quantum algorithm for solving linear systems of equations. *Physical Review Letters* 15(103):150502, 2009. — arXiv:0811.3171
- [210] Guoming Wang Quantum algorithms for approximating the effective resistances of electrical networks. *arXiv:1311.1851* — arXiv:1311.1851
- [280] Tsuyoshi Ito and Stacey Jeffery Approximate span programs *arXiv:1507.00432*, 2015. — arXiv:1507.00432
