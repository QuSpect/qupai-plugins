---
name: "String Rewriting"
slug: "string-rewriting"
category: "Approximation and Simulation Algorithms"
speedup: "Superpolynomial"
summary: "字符串重写/半群字问题,某些情形有超多项式量子加速。"
quspect: "large"
aliases: ["字符串重写", "半群字问题", "string rewriting"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# String Rewriting

> 字符串重写/半群字问题,某些情形有超多项式量子加速。

String rewriting is a fairly general model of computation. String rewriting systems (sometimes called grammars) are specified by a list of rules by which certain substrings are allowed to be replaced by certain other substrings. For example, context free grammars, are equivalent to the pushdown automata. In [59], Janzing and Wocjan showed that a certain string rewriting problem is PromiseBQP-complete. Thus quantum computers can solve it in polynomial time, but classical computers probably cannot. Given three strings *s,t,t'*, and a set of string rewriting rules satisfying certain promises, the problem is to find a certain approximation to the difference between the number of ways of obtaining *t* from *s* and the number of ways of obtaining *t'* from *s*. Similarly, certain problems of approximating the difference in number of paths between pairs of vertices in a graph, and difference in transition probabilities between pairs of states in a random walk are also BQP-complete [58].

## References cited by this entry

- [58] Dominik Janzing and Pawel Wocjan BQP-complete problems concerning mixing properties of classical random walks on sparse graphs. *arXiv:quant-ph/0610235*, 2006. — arXiv:quant-ph/0610235
- [59] Dominik Janzing and Pawel Wocjan A promiseBQP-complete string rewriting problem. *Quantum Information and Computation*, 10(3/4):234-257, 2010. — arXiv:0705.1180
