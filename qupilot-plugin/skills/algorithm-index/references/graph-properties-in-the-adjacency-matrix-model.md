---
name: "Graph Properties in the Adjacency Matrix Model"
slug: "graph-properties-in-the-adjacency-matrix-model"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "邻接矩阵 oracle 下判定图性质(连通/二分等),Grover/游走给多项式加速。"
quspect: "tool"
aliases: ["图性质", "邻接矩阵模型", "连通性判定", "图算法"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Graph Properties in the Adjacency Matrix Model

> 邻接矩阵 oracle 下判定图性质(连通/二分等),Grover/游走给多项式加速。

Let *G* be a graph of *n* vertices. We are given access to an oracle, which given a pair of integers in {1,2,...,*n*} tells us whether the corresponding vertices are connected by an edge. Building on previous work [35,52,36], Dürr *et al.* [34] show that the quantum query complexity of finding a minimum spanning tree of weighted graphs, and deciding connectivity for directed and undirected graphs have $ \Theta(n^{3/2}) $ quantum query complexity, and that finding lowest weight paths has $ O(n^{3/2}\log^2 n) $ quantum query complexity. Deciding whether a graph is bipartite, detecting cycles, and deciding whether a given vertex can be reached from another (st-connectivity) can all be achieved using a number of queries and quantum gates that both scale as $ \widetilde{O}(n^{3/2}) $, and only logarithmically many qubits, as shown in [317], building upon [13, 272, 318]. A span-program-based quantum algorithm for detecting trees of a given size as minors in $ \widetilde{O}(n) $ time is given in [240]. A graph property is sparse if there exists a constant *c* such that every graph with the property has a ratio of edges to vertices at most *c*. Childs and Kothari have shown that all sparse graph properties have query complexity $ \Theta(n^{2/3}) $ if they cannot be characterized by a list of forbidden subgraphs and $ o(n^{2/3}) $ (little-o) if they can [140]. The former algorithm is based on Grover search, the latter on the quantum walk formalism of [141]. By Mader's theorem, sparse graph properties include all nontrivial minor-closed properties. These include planarity, being a forest, and not containing a path of given length. According to the widely-believed Aanderaa-Karp-Rosenberg conjecture, all of the above problems have $ \Omega(n^2) $ classical query complexity. Another interesting computational problem is finding a subgraph *H* in a given graph *G*. The simplest case of this finding the triangle, that is, the clique of size three. The fastest known quantum algorithm for this finds a triangle in $ O(n^{5/4}) $ quantum queries [319], improving upon [276, 175, 171, 70, 152, 21]. Stronger quantum query complexity upper bounds are known when the graphs are sufficiently sparse [319, 320]. Classically, triangle finding requires $ \Omega(n^2) $ queries [21]. More generally, a quantum computer can find an arbitrary subgraph of *k* vertices using $ O(n^{2-2/k-t}) $ queries where $ t=(2k-d-3)/(k(d+1)(m+2)) $ and *d* and *m* are such that *H* has a vertex of degree *d* and *m*+*d* edges [153]. This improves on the previous algorithm of [70]. In some cases, this query complexity is beaten by the quantum algorithm of [140], which finds *H* using $ \widetilde{O}\left( n^{\frac{3}{2}-\frac{1}{\mathrm{vc}(H)+1}} \right) $ queries, provided *G* is sparse, where vc(*H*) is the size of the minimal vertex cover of *H*. A quantum algorithm for finding constant-sized sub-hypergraphs over 3-uniform hypergraphs in $ O(n^{1.883}) $ queries is given in [241].

## References cited by this entry

- [13] A. Berzina, A. Dubrovsky, R. Frivalds, L. Lace, and O. Scegulnaja Quantum query complexity for some graph problems. In *Proceedings of the 30th Conference on Current Trends in Theory and Practive of Computer Science*, pages 140-150, 2004.
- [21] Harry Burhrman, Christoph Dürr, Mark Heiligman, Peter Høyer, Frédéric Magniez, Miklos Santha, and Ronald de Wolf Quantum algorithms for element distinctness. In *Proceedings of the 16th IEEE Annual Conference on Computational Complexity*, pages 131-137, 2001. — arXiv:quant-ph/0007016
- [34] Christoph Dürr, Mark Heiligman, Peter Høyer, and Mehdi Mhalla Quantum query complexity of some graph problems. *SIAM Journal on Computing*, 35(6):1310-1328, 2006. — arXiv:quant-ph/0401091
- [35] Christoph Dürr and Peter Høyer A quantum algorithm for finding the minimum. *arXiv:quant-ph/9607014*, 1996. — arXiv:quant-ph/9607014
- [36] Christoph Dürr, Mehdi Mhalla, and Yaohui Lei Quantum query complexity of graph connectivity. *arXiv:quant-ph/0303169*, 2003. — arXiv:quant-ph/0303169
- [52] Mark Heiligman Quantum algorithms for lowest weight paths and spanning trees in complete graphs. *arXiv:quant-ph/0303131*, 2003. — arXiv:quant-ph/0303131
- [70] Frédéric Magniez, Miklos Santha, and Mario Szegedy Quantum algorithms for the triangle problem. *SIAM Journal on Computing*, 37(2):413-424, 2007. — arXiv:quant-ph/0310134
- [140] Andrew Childs and Robin Kothari Quantum query complexity of minor-closed graph properties. In *Proceedings of the 28th Symposium on Theoretical Aspects of Computer Science (STACS 2011)*, pg. 661-672 — arXiv:1011.1443
- [141] Frédéric Magniez, Ashwin Nayak, Jérémie Roland, and Miklos Santha Search via quantum walk. In *Proceedings STOC 2007*, pg. 575-584. — arXiv:quant-ph/0608026
- [152] Aleksandrs Belovs Span programs for functions with constant-sized 1-certificates. In *Proceedings of STOC 2012*, pg. 77-84. — arXiv:1105.4024
- [153] Troy Lee, Frédéric Magniez, and Mikos Santha A learning graph based quantum query algorithm for finding constant-size subgraphs. *Chicago Journal of Theoretical Computer Science*, Vol. 2012, Article 10, 2012. — arXiv:1109.5135
- [171] Stacey Jeffery, Robin Kothari, and Frédéric Magniez Nested quantum walks with quantum data structures. In *Proceedings of the 24th ACM-SIAM Symposium on Discrete Algorithms (SODA'13)*, pg. 1474-1485, 2013. — arXiv:1210.1199
- [175] Troy Lee, Frédéric Magniez, and Miklos Santha Improved quantum query algorithms for triangle finding and associativity testing. *arXiv:1210.1014*, 2012. — arXiv:1210.1014
- [240] Guoming Wang Span-program-based quantum algorithm for tree detection *arXiv:1309.7713, 2013.* — arXiv:1309.7713
- [241] François Le Gall, Harumichi Nishimura, and Seiichiro Tani Quantum algorithm for finding constant-sized sub-hypergraphs over 3-uniform hypergraphs In *Proceedings of COCOON, 2014. pg. 429-440* — arXiv:1310.4127
- [272] Agnis Āriņš Span-program-based quantum algorithms for graph bipartiteness and connectivity *arXiv:1510.07825*, 2015. — arXiv:1510.07825
- [276] François Le Gall Improved quantum algorithm for triangle finding via combinatorial arguments In *Proceedings of the 55th IEEE Annual Symposium on Foundations of Computer Science (FOCS)*, pg. 216-225, 2014. — arXiv:1407.0085
- [317] Chris Cade, Ashley Montanaro, and Aleksandrs Belovs Time and space efficient quantum algorithms for detecting cycles and testing bipartiteness *arXiv:1610.00581*, 2016. — arXiv:1610.00581
- [318] A. Belovs and B. Reichardt Span programs and quantum algorithms for st-connectivity and claw detection In *European Symposium on Algorithms (ESA'12)*, pg. 193-204, 2012. — arXiv:1203.2603
- [319] Titouan Carette, Mathieu Laurière, and Frédéric Magniez Extended learning graphs for triangle finding *arXiv:1609.07786*, 2016. — arXiv:1609.07786
- [320] F. Le Gall and N. Shogo Quantum algorithm for triangle finding in sparse graphs In *Proceedings of the 26th International Symposium on Algorithms and Computation (ISAAC'15)*, pg. 590-600, 2015.
