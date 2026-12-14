---
name: "Deutsch-Jozsa"
slug: "deutsch-jozsa"
category: "Oracular Algorithms"
speedup: "Exponential over P, none over BPP"
summary: "一次查询判定 oracle 是常值还是平衡函数;最早展示量子指数优势的算法。"
quspect: "full"
aliases: ["DJ", "DJ算法", "Deutsch-Jozsa", "判断常值或平衡", "常函数平衡函数"]
implementations:
  - "Classiq https://short.classiq.io/deutsch_josza"
  - "PennyLane https://pennylane.ai/codebook/basic-quantum-algorithms/deutsch-jozsa"
source: "https://quantumalgorithmzoo.org/ (snapshot 2026-08-09)"
---

# Deutsch-Jozsa

> 一次查询判定 oracle 是常值还是平衡函数;最早展示量子指数优势的算法。

We are given an oracle whose input is *n* bits and whose output is one bit. We are promised that out of the $ 2^n $ possible inputs, either all of them, none of them, or half of them yield output 1. The task is to distinguish the balanced case (half of all inputs yield output 1) from the constant case (all or none of the inputs yield output 1). It was shown by Deutsch [32] that for *n=1*, this can be solved on a quantum computer using one query, whereas any deterministic classical algorithm requires two. This was historically the first well-defined quantum algorithm achieving a speedup over classical computation. (A related, more recent, pedagogical example is given in [259].) A single-query quantum algorithm for arbitrary *n* was developed by Deutsch and Jozsa in [33]. Although probabilistically easy to solve with *O(1)* queries, the Deutsch-Jozsa problem has exponential worst case deterministic query complexity classically.

## 在本产品中搭建(本地可搭)

要搭出可跑实例,先读对应配方 skill 再动手:线路类(搜索/纠缠/QFT 等)见 `skill({"name":"circuit-recipes"})`,变分类(VQE/QAOA)见 `skill({"name":"variational"})`,QUBO/Ising 建模见 `skill({"name":"ising-optimization"})` 及各应用模板;量子线路代码规范见 `skill({"name":"quspect-api"})`。别凭本条目直接手搓线路。

## References cited by this entry

- [32] David Deutsch Quantum theory, the Church-Turing principle, and the universal quantum computer. *Proceedings of the Royal Society of London Series A*, 400:97-117, 1985.
- [33] David Deutsch and Richard Jozsa Rapid solution of problems by quantum computation. *Proceedings of the Royal Society of London Series A*, 493:553-558, 1992.
- [259] Z. Gedik Computational speedup with a single qutrit *arXiv:1403.5861*, 2014. — arXiv:1403.5861
