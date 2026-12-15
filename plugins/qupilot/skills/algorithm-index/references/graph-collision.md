---
name: "Graph Collision"
slug: "graph-collision"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "图碰撞问题,作为许多图算法的子程序;量子游走给出多项式加速。"
quspect: "sandbox"
aliases: ["图碰撞", "graph collision"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Graph Collision

> 图碰撞问题,作为许多图算法的子程序;量子游走给出多项式加速。

We are given an undirected graph of *n* vertices and oracle access to a labeling of the vertices by 1 and 0. The graph collision problem is, by querying this oracle, to decide whether there exist a pair of vertices, connected by an edge, both of which are labeled 1. One can embed Grover's unstructured search problem as an instance of graph collision by choosing the star graph, labeling the center 1, and labeling the remaining vertices by the database entries. Hence, this problem has quantum query complexity $ \Omega(\sqrt{n}) $ and classical query complexity $ \Theta (n) $. In [70], Magniez, Nayak, and Szegedy gave a $ O(N^{2/3}) $-query quantum algorithm for graph collision on general graphs. This remains the best upper bound on quantum query complexity for this problem on general graphs. However, stronger upper bounds have been obtained for several special classes of graphs. Specifically, the quantum query complexity on a graph *G* is $ \widetilde{O}(\sqrt{n} + \sqrt{l}) $ where *l* is the number of non-edges in *G* [161], $O(\sqrt{n} \alpha^{1/6}) $ where $\alpha$ is the size of the largest independent set of *G* [172], $O(\sqrt{n} + \sqrt{\alpha^*})$ where $ \alpha^* $ is the maximum total degree of any independent set of *G* [200], and $O(\sqrt{n} t^{1/6}) $ where *t* is the treewidth of *G* [201]. Furthermore, the quantum query complexity is $ \widetilde{O}(\sqrt{n}) $ with high probability for random graphs in which the presence or absence of an edge between each pair of vertices is chosen independently with fixed probability, (*i.e.* Erdős-Rényi graphs) [200]. See [201] for a summary of these results as well as new upper bounds for two additional classes of graph that are too complicated to describe here.

## References cited by this entry

- [70] Frédéric Magniez, Miklos Santha, and Mario Szegedy Quantum algorithms for the triangle problem. *SIAM Journal on Computing*, 37(2):413-424, 2007. — arXiv:quant-ph/0310134
- [161] Stacey Jeffery, Robin Kothari, and Frédéric Magniez Improving quantum query complexity of Boolean matrix multiplication using graph collision. In *Proceedings of ICALP 2012*, pg. 522-532. — arXiv:1112.5855
- [172] Aleksandrs Belovs Learning-graph-based quantum algorithm for k-distinctness. *Proceedings of STOC 2012*, pg. 77-84. — arXiv:1205.1534
- [200] D. Gavinsky and T. Ito A quantum query algorithm for the graph collision problem. *arXiv:1204.1527*, 2012. — arXiv:1204.1527
- [201] Andris Ambainis, Kaspars Balodis, Jānis Iraids, Raitis Ozols, and Juris Smotrovs Parameterized quantum query complexity of graph collision. *arXiv:1305.1021*, 2013. — arXiv:1305.1021
