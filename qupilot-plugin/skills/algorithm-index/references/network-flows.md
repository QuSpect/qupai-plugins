---
name: "Network flows"
slug: "network-flows"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "图的网络流/匹配问题,量子对经典有多项式加速。"
quspect: "large"
aliases: ["网络流", "最大流", "最小割流", "图的流问题"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Network flows

> 图的网络流/匹配问题,量子对经典有多项式加速。

A network is a directed graph whose edges are labeled with numbers indicating their carrying capacities, and two of whose vertices are designated as the source and the sink. A flow on a network is an assignment of flows to the edges such that no flow exceeds that edge's capacity, and for each vertex other than the source and sink, the total inflow is equal to the total outflow. The network flow problem is, given a network, to find the flow that maximizes the total flow going from source to sink. For a network with *n* vertices, *m* edges, and integer capacities of maximum magnitude *U*, [168] gives a quantum algorithm to find the maximal flow in time $ O(\min \{n^{7/6} \sqrt{m} \ U^{1/3}, \sqrt{nU}m\} \times \log n) $. The network flow problem is closely related to the problem of finding a maximal matching of a graph, that is, a maximal-size subset of edges that connects each vertex to at most one other vertex. The paper [168] gives algorithms for finding maximal matchings that run in time $ O(n \sqrt{m+n} \log n) $ if the graph is bipartite, and $ O(n^2 ( \sqrt{m/n} + \log n) \log n) $ in the general case. The core of these algorithms is Grover search. The known upper bounds on classical complexity of the network flow and matching problems are complicated to state because different classical algorithms are preferable in different parameter regimes. However, in certain regimes, the above quantum algorithms beat all known classical algorithms. (See [168] for details.)

## References cited by this entry

- [168] Andris Ambainis and Robert Špalek Quantum algorithms for matching and network flows. *Proceedings of STACS 2007*, pg. 172-183. — arXiv:quant-ph/0508205
