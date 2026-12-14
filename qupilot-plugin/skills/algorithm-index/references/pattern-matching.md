---
name: "Pattern matching"
slug: "pattern-matching"
category: "Oracular Algorithms"
speedup: "Superpolynomial"
summary: "字符串模式匹配:最坏情形用 Grover 配合确定性采样,查询数约 √n+√m,是平方级加速;平均情形在 m 大于 log n 量级时,用推广的 Kuperberg 筛才有超多项式加速。"
quspect: "tool"
aliases: ["模式匹配", "字符串匹配", "子串查找", "字符串搜索"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Pattern matching

> 字符串模式匹配:最坏情形用 Grover 配合确定性采样,查询数约 √n+√m,是平方级加速;平均情形在 m 大于 log n 量级时,用推广的 Kuperberg 筛才有超多项式加速。

Given strings *T* of length *n* and *P* of length *m* < *n*, both from some finite alphabet, the pattern matching problem is to find an occurrence of *P* as a substring of *T* or to report that *P* is not a substring of *T*. More generally, *T* and *P* could be *d*-dimensional arrays rather than one-dimensional
arrays (strings). Then, the pattern matching problem is to return the location of *P* as a $m \times m \times \ldots \times m$ block within the $n \times n \times \ldots \times n$ array *T* or report that no such location exists. The $ \Omega(\sqrt{N}) $ query lower bound for unstructured search [216] implies that the worst-case quantum query complexity of this problem is $ \Omega ( \sqrt{n} + \sqrt{m} ) $. A quantum algorithm achieving this, up to logarithmic factors, was obtained in [217]. This quantum algorithm works through the use of Grover's algorithm together with a classical method called deterministic sampling. More recently, Montanaro showed that superpolynomial quantum speedup can be achieved on average case instances of pattern matching, provided that *m* is greater than logarithmic in *n*. Specifically, the quantum algorithm given in [215] solves average case pattern matching in $ \widetilde{O}((n/m)^{d/2} 2^{O(d^{3/2} \sqrt{\log m})})$ time. This quantum algorithm is constructed by generalizing Kuperberg's quantum sieve algorithm [66] for dihedral hidden subgroup and hidden shift problems so that it can operate in *d* dimensions and accommodate small amounts of noise, and then classically reducing the pattern matching problem to this noisy *d*-dimensional version of hidden shift. A quantum algorithm for string matching with $\widetilde{O} (\sqrt{n}) $ complexity is given in [435] in a different input model, where the strings are written out in their entirety using $n + m$ qubits rather than through quantum queries to an oracle providing individual bits.

## References cited by this entry

- [66] Greg Kuperberg A subexponential-time quantum algorithm for the dihedral hidden subgroup problem. *SIAM Journal on Computing*, 35(1):170-188, 2005. — arXiv:quant-ph/0302112
- [215] Ashley Montanaro Quantum pattern matching fast on average *arXiv:1408.1816* — arXiv:1408.1816
- [216] Charles H. Bennett, Ethan Bernstein, Gilles Brassard, and Umesh Vazirani Strengths and weaknesses of quantum computing *SIAM J. Comput. 26(5):1524-1540, 1997* — arXiv:quant-ph/9701001
- [217] H. Ramesh and V. Vinay String matching in $ \widetilde{O}(\sqrt{n} + \sqrt{m}) $ quantum time *Journal of Discrete Algorithms 1:103-110, 2003* — arXiv:quant-ph/0011049
- [435] Pradeep Niroula and Yunseong Nam A quantum algorithm for string matching *NPJ Quantum Information*, 7:37, 2021.
