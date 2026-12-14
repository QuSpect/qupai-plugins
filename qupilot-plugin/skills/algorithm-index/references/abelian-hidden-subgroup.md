---
name: "Abelian Hidden Subgroup"
slug: "abelian-hidden-subgroup"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "阿贝尔隐子群问题,QFT 求解;是 Shor 因数分解、离散对数的共同数学母题。"
quspect: "partial"
aliases: ["阿贝尔隐子群", "HSP", "隐子群问题", "阿贝尔隐藏子群"]
implementations:
  - "Classiq https://short.classiq.io/simon"
  - "Cirq https://github.com/quantumlib/Cirq/blob/main/examples/simon_algorithm.py"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Abelian Hidden Subgroup

> 阿贝尔隐子群问题,QFT 求解;是 Shor 因数分解、离散对数的共同数学母题。

Let *G* be a finitely generated Abelian group, and let *H* be some subgroup of *G* such that *G/H* is finite. Let *f* be a function on *G* such that for any $ g_1,g_2 \in G $, $ f(g_1) = f(g_2) $ if and only if $ g_1 $ and $ g_2 $ are in the same coset of *H*. The task is to find *H* (*i.e.* find a set of generators for *H*) by making queries to *f*. This is solvable on a quantum computer using $ O(\log \vert G\vert) $ queries, whereas classically $ \Omega(|G|) $ are required. This algorithm was first formulated in full generality by Boneh and Lipton in [14]. However, proper attribution of this algorithm is difficult because, as described in chapter 5 of [76], it subsumes many historically important quantum algorithms as special cases, including Simon's algorithm [108], which was the inspiration for Shor's period finding algorithm, which forms the core of his factoring and discrete-log algorithms. The Abelian hidden subgroup algorithm is also at the core of the Pell's equation, principal ideal, unit group, and class group algorithms. In certain instances, the Abelian hidden subgroup problem can be solved using a single query rather than order $ \log(\vert G\vert) $, as shown in [30]. It is normally assumed in period finding that the function $f(x) \neq f(y) $ unless $ x-y = s $, where $ s $ is the period. A quantum algorithm which applies even when this restriction is relaxed is given in [388]. Period finding has been generalized to apply to oracles which provide only the few most significant bits about the underlying function in [389].

## 在本产品中搭建(部分可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [14] D. Boneh and R. J. Lipton Quantum cryptanalysis of hidden linear functions. In Don Coppersmith, editor, *CRYPTO '95*, Lecture Notes in Computer Science, pages 424-437. Springer-Verlag, 1995.
- [30] J. Niel de Beaudrap, Richard Cleve, and John Watrous Sharp quantum versus classical query complexity separations. *Algorithmica*, 34(4):449-461, 2002. — arXiv:quant-ph/0011065
- [76] Michael A. Nielsen and Isaac L. Chuang. *Quantum Computation and Quantum Information*. Cambridge University Press, Cambridge, UK, 2000.
- [108] D. Simon On the Power of Quantum Computation. In *Proceedings of the 35th Symposium on Foundations of Computer Science*, pg. 116-123, 1994.
- [388] Lisa Hales and Sean Hallgren An improved quantum Fourier transform algorithm and applications. In *Proceedings of FOCS 2000*, pg. 515-525.
- [389] Igor Shparlinski and Arne Winterhof Quantum period reconstruction of approximate sequences *Information Processing Letters*, 103:211-215, 2007.
