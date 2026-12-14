---
name: "Ordered Search"
slug: "ordered-search"
category: "Oracular Algorithms"
speedup: "Constant factor"
summary: "有序表中搜索,量子仅在常数因子上优于经典二分;最优约 0.221 log₂N 次查询(下界 ln2/π,2026 年已由精确算法达到)。"
quspect: "sandbox"
aliases: ["有序搜索", "有序表搜索", "二分搜索加速", "排序表查找"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Ordered Search

> 有序表中搜索,量子仅在常数因子上优于经典二分;最优约 0.221 log₂N 次查询(下界 ln2/π,2026 年已由精确算法达到)。

We are given oracle access to a list of *N* numbers in order from least to greatest. Given a number *x*, the task is to find out where in the list it would fit. Classically, the best possible algorithm is binary search which takes $ \log_2 N $ queries. Farhi *et al.* showed that a quantum computer can achieve this using 0.53 $ \log_2 N $ queries [39]. Currently, the best known deterministic quantum algorithm for this problem uses 0.433 $ \log_2 N $ queries [103]. A lower bound of $ \frac{\ln 2}{\pi} \log_2 N $ quantum queries has been proven for this problem [219, 24]. In [10], a randomized quantum algorithm is given whose expected query complexity is less than $ \frac{1}{3} \log_2 N $.

## Since the snapshot (checked 2026-11-06)

The text above is the Zoo's 2026-08-09 snapshot. Two later results change what is "best known":

- In 2025, Carolan, Childs, Kovacs-Deak and Schaeffer showed that any bounded-error $k$-query algorithm for ordered search can be made translation-invariant with the same $k$, and found by linear programming an exact 5-query algorithm for a list of length 7265, which asymptotically uses $5 \log_{7265} N \approx 0.390 \log_2 N$ queries [CCKS25].
- In 2026, Carolan and Childs gave two algorithms that use the optimal $\frac{1}{\pi} \ln N + o(\log N) \approx 0.221 \log_2 N$ queries: a zero-error one and an exact one [CC26]. The exact one meets the lower bound above, so the best known deterministic (exact) algorithm now uses $\frac{\ln 2}{\pi} \log_2 N$ queries to leading order, and the open question of the constant is closed.

## References cited by this entry

- [10] Michael Ben-Or and Avinatan Hassidim Quantum search in an ordered list via adaptive learning. *arXiv:quant-ph/0703231*, 2007. — arXiv:quant-ph/0703231
- [24] Andrew Childs and Troy Lee Optimal quantum adversary lower bounds for ordered search. *Proceedings of ICALP 2008* — arXiv:0708.3396
- [39] Edward Farhi, Jeffrey Goldstone, Sam Gutmann, and Michael Sipser Invariant quantum algorithms for insertion into an ordered list. *arXiv:quant-ph/9901059*, 1999. — arXiv:quant-ph/9901059
- [103] A. M. Childs, A. J. Landahl, and P. A. Parrilo Quantum algorithms for the ordered search problem via semidefinite programming. *Physical Review A*, 75 032335, 2007. — arXiv:quant-ph/0608161
- [219] Peter Høyer, Jan Neerbek, and Yaoyun Shi Quantum complexities of ordered searching, sorting, and element distinctness In *Proceedings of ICALP pg. 346-357, 2001* — arXiv:quant-ph/0102078
- [CC26] Joseph Carolan and Andrew M. Childs. Optimal quantum algorithms for ordered search. 2026. — arXiv:2609.34293
- [CCKS25] Joseph Carolan, Andrew M. Childs, Matt Kovacs-Deak and Luke Schaeffer. Translation-invariant quantum algorithms for ordered search are optimal. 2025. — arXiv:2503.21090
