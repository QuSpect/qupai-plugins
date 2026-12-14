---
name: "Graph Properties in the Adjacency List Model"
slug: "graph-properties-in-the-adjacency-list-model"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "邻接表 oracle 下判定图性质,针对稀疏图的多项式量子加速。"
quspect: "sandbox"
aliases: ["图性质", "邻接表模型", "稀疏图算法"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Graph Properties in the Adjacency List Model

> 邻接表 oracle 下判定图性质,针对稀疏图的多项式量子加速。

Let *G* be a graph of *N* vertices, *M* edges, and degree *d*. We are given access to an oracle which, when queried with the label of a vertex and $ j \in \{1,2,\ldots,d\} $ outputs the *j*th neighbor of the vertex or null if the vertex has degree less than *d*. Suppose we are given the promise that *G* is either bipartite or is far from bipartite in the sense that a constant fraction of the edges would need to be removed to achieve bipartiteness. Then, as shown in [144], the quantum complexity of deciding bipartiteness is $ \widetilde{O}(N^{1/3}) $. Also in [144], it is shown that distinguishing expander graphs from graphs that are far from being expanders has quantum complexity $ \widetilde{O}(N^{1/3}) $ and $ \widetilde{\Omega}(N^{1/4}) $, whereas the classical complexity is $ \widetilde{\Theta}(\sqrt{N}) $. The key quantum algorithmic tool is Ambainis' algorithm for element distinctness. In [34], it is shown that finding a minimal spanning tree has quantum query complexity $ \Theta(\sqrt{NM}) $, deciding graph connectivity has quantum query complexity $ \Theta(N) $ in the undirected case, and $ \widetilde{\Theta}(\sqrt{NM}) $ in the directed case, and computing the lowest weight path from a given source to all other vertices on a weighted graph has quantum query complexity $ \widetilde{\Theta}(\sqrt{NM}) $. In [317] quantum algorithms are given for st-connectivity, deciding bipartiteness, and deciding whether a graph is a forest, which run in $ \widetilde{O}(N \sqrt{d}) $ time and use only logarithmically many qubits.

## References cited by this entry

- [34] Christoph Dürr, Mark Heiligman, Peter Høyer, and Mehdi Mhalla Quantum query complexity of some graph problems. *SIAM Journal on Computing*, 35(6):1310-1328, 2006. — arXiv:quant-ph/0401091
- [144] Andris Ambainis, Andrew Childs, and Yi-Kai Liu Quantum property testing for bounded-degree graphs. In *Proceedings of RANDOM '11*: Lecture Notes in Computer Science 6845, pp. 365-376, 2011. — arXiv:1012.3174
- [317] Chris Cade, Ashley Montanaro, and Aleksandrs Belovs Time and space efficient quantum algorithms for detecting cycles and testing bipartiteness *arXiv:1610.00581*, 2016. — arXiv:1610.00581
