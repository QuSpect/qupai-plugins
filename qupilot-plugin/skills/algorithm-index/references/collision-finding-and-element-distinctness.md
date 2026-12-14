---
name: "Collision Finding and Element Distinctness"
slug: "collision-finding-and-element-distinctness"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "碰撞查找与元素不同性,量子游走给出优于 Grover 的加速;对哈希碰撞攻击相关。"
quspect: "sandbox"
aliases: ["碰撞查找", "元素不同性", "碰撞问题", "找碰撞", "element distinctness"]
related: ["graph-collision"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Collision Finding and Element Distinctness

> 碰撞查找与元素不同性,量子游走给出优于 Grover 的加速;对哈希碰撞攻击相关。

Suppose we are given oracle access to a two to one function *f* on a domain of size *N*. The collision problem is to find a pair $ x,y \in \{1,2,\ldots,N\} $ such that *f(x) = f(y)*. The classical randomized query complexity of this problem is $ \Theta(\sqrt{N}) $, whereas, as shown by Brassard *et al.*, a quantum computer can achieve this using $O(N^{1/3}) $ queries [18]. (See also [315].) Removing the promise that *f* is two-to-one yields a problem called element distinctness, which has $ \Theta(N) $ classical query complexity. Improving upon [21], Ambainis gives a quantum algorithm with query complexity of $ O(N^{2/3}) $ for element distinctness, which is optimal [7, 374]. An quantum algorithm for finding many collisions is given in [535].The problem of deciding whether any *k*-fold collisions exist is called *k*-distinctness. Improving upon [7,154], the best quantum query complexity for *k*-distinctness is $ O(n^{3/4 - 1/(4(2^k-1))}) $ [172, 173]. The series of works [7, 363], culminating in [464], show that this is also the quantum time complexity for all *k*, up to logarithmic factors. Given two functions *f* and *g*, on domains of size *N* and *M*, respectively a claw is a pair *x,y* such that *f(x) = g(y)*. In the case that *N*=*M*, the algorithm of [7] solves claw-finding in $ O(N^{2/3}) $ queries, improving on the previous $ O(N^{3/4} \log N) $ quantum algorithm of [21]. Further work gives improved query complexity for various parameter regimes in which $N \neq M$ [364, 365]. More generally, a related problem to element distinctness, is, given oracle access to a sequence, to estimate the $k^{\mathrm{th}}$ frequency moment $F_k = \sum_j n_j^k $, where $n_j$ is the number of times that *j* occurs in the sequence. An approximately quadratic speedup for this problem is obtained in [277]. See also graph collision.

## References cited by this entry

- [7] Andris Ambainis Quantum walk algorithm for element distinctness. *SIAM Journal on Computing*, 37:210-239, 2007. — arXiv:quant-ph/0311001
- [18] Gilles Brassard, Peter Høyer, and Alain Tapp Quantum algorithm for the collision problem. *ACM SIGACT News*, 28:14-19, 1997. — arXiv:quant-ph/9705002
- [21] Harry Burhrman, Christoph Dürr, Mark Heiligman, Peter Høyer, Frédéric Magniez, Miklos Santha, and Ronald de Wolf Quantum algorithms for element distinctness. In *Proceedings of the 16th IEEE Annual Conference on Computational Complexity*, pages 131-137, 2001. — arXiv:quant-ph/0007016
- [154] Aleksandrs Belovs and Troy Lee Quantum algorithm for k-distinctness with prior knowledge on the input. *arXiv:1108.3022*, 2011. — arXiv:1108.3022
- [172] Aleksandrs Belovs Learning-graph-based quantum algorithm for k-distinctness. *Proceedings of STOC 2012*, pg. 77-84. — arXiv:1205.1534
- [173] Andrew Childs, Stacey Jeffery, Robin Kothari, and Frédéric Magniez A time-efficient quantum walk for 3-distinctness using nested updates. *arXiv:1302.7316*, 2013. — arXiv:1302.7316
- [277] Ashley Montanaro The quantum complexity of approximating the frequency moments *arXiv:1505.00113*, 2015. — arXiv:1505.00113
- [315] Gilles Brassard, Peter Høyer, and Alain Tapp Quantum cryptanalysis of hash and claw-free functions In *Proceedings of the 3rd Latin American symposium on Theoretical Informatics (LATIN'98)*, pg. 163-169, 1998.
- [363] Stacey Jeffery Frameworks for Quantum Algorithms PhD thesis, U. Waterloo, 2014.
- [364] Seiichiro Tani An improved claw finding algorithm using quantum walk In *Mathematical Foundations of Computer Science (MFCS)*, pg. 536-547, 2007. — arXiv:0708.2584
- [365] K. Iwama and A. Kawachi A new quantum claw-finding algorithm for three functions *New Generation Computing*, 21(4):319-327, 2003.
- [374] Renato Portugal Element distinctness revisited *arXiv:1711.11336*, 2017. — arXiv:1711.11336
- [464] Stacey Jeffery and Sebastian Zur Multidimensional quantum walks *Proceedings of STOC23*, 1125-1130, 2023. — arXiv:2208.13492
- [535] Xavier Bonnetain, André Chailloux, André Schrottenloher, and Yixin Shen Finding Many Collisions via Reusable Quantum Walks: Application to Lattice Sieving In *Proceedings of Eurocrypt*, pg. 221-251, 2022. — arXiv:2205.14023
