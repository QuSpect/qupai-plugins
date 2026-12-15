---
name: "Welded Tree"
slug: "welded-tree"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "焊接树穿越问题,连续时间量子游走给出对经典的指数级加速的经典范例。"
quspect: "sandbox"
aliases: ["焊接树", "融合树", "welded tree", "连续时间量子游走"]
implementations:
  - "Classiq https://short.classiq.io/glued_trees"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Welded Tree

> 焊接树穿越问题,连续时间量子游走给出对经典的指数级加速的经典范例。

Some computational problems can be phrased in terms of the query complexity of finding one's way through a maze. That is, there is some graph *G* to which one is given oracle access. When queried with the label of a given node, the oracle returns a list of the labels of all adjacent nodes. The task is, starting from some source node (*i.e.* its label), to find the label of a certain marked destination node. As shown by Childs *et al.* [26], quantum computers can exponentially outperform classical computers at this task for at least some graphs. Specifically, consider the graph obtained by joining together two depth-*n* binary trees by a random "weld" such that all nodes but the two roots have degree three. Starting from one root, a quantum computer can find the other root using poly(*n*) queries, whereas this is provably impossible using classical queries.

## References cited by this entry

- [26] Andrew M. Childs, Richard Cleve, Enrico Deotto, Edward Farhi, Sam Gutmann, and Daniel A. Spielman Exponential algorithmic speedup by quantum walk. In *Proceedings of the 35th ACM Symposium on Theory of Computing*, pages 59-68, 2003. — arXiv:quant-ph/0209131
