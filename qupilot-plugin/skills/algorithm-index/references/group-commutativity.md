---
name: "Group Commutativity"
slug: "group-commutativity"
category: "Oracular Algorithms"
speedup: "Polynomial"
summary: "判定黑箱群是否阿贝尔(可交换),量子有多项式加速。"
quspect: "sandbox"
aliases: ["群可交换性", "群对易", "阿贝尔判定"]
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Group Commutativity

> 判定黑箱群是否阿贝尔(可交换),量子有多项式加速。

We are given a list of *k* generators for a group *G* and access to a blackbox implementing group multiplication. By querying this blackbox we wish to determine whether the group is commutative. The best known classical algorithm is due to Pak and requires *O(k)* queries. Magniez and Nayak have shown that the quantum query complexity of this task is $ \widetilde{\Theta}(k^{2/3}) $ [139].

## References cited by this entry

- [139] Frédéric Magniez and Ashwin Nayak Quantum complexity of testing group commutativity. In *Proceedings of 32nd International Colloquium on Automata, Languages and Programming.* LNCS 3580, pg. 1312-1324, 2005. — arXiv:quant-ph/0506265
