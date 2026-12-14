---
name: circuit-recipes
description: QuSpect circuits for Bell and GHZ states, Grover search, Grover-Long and QFT.
---

只加载本次任务需要的 QuSpect 工具。若工具已在当前清单中，可直接使用。用户同时要画图和采样时，先调用
`mcp__quspect__load_tools({"tools":["render_circuit_svg","run_sampling"]})`，
再调用 `mcp__quspect__render_circuit_svg` 和 `mcp__quspect__run_sampling`。
下文使用工具短名。不要在终端中运行 MCP 工具。未登录时，请用户点击 QuPilot 登录 QuPai，
或输入 `/qupilot login`，不要索取或读取密钥。引用文件的相对路径从本技能所在的目录起算。

# 量子算法配方

用 quspect-api 的受限语法搭建线路。

## Bell / GHZ(纠缠)

Bell(2 比特最大纠缠):
```python
from quspect import QuantumCircuit

qc = QuantumCircuit(name="bell")
qc.h(0).cx(0, 1).measure_all()  # 采样应约 50% |00> + 50% |11>
```

GHZ(n 比特):`qc.h(0)` 后对 `i` 从 1 到 n−1(`for i in range(1, n)`)做 `qc.cx(0, i)`,
再 measure_all;采样约 50% 全 0 + 50% 全 1。别从 0 起——`cx(0, 0)` 会被拒绝(`Gate cx requires distinct qubits`)。

## Grover 搜索(标准,√N 加速,概率性)

见 `references/grover.md`。要点:均匀叠加 → J 次(oracle 相位翻转目标态 + 扩散算子),
J ≈ (π/4)√(N/M)。2 比特单目标一次迭代即可;**单目标(M=1)时 3 比特及以上概率<1**
(N=8、M=1、J=1 为 78%),可能过旋转。M 不同结论不同:N=8、M=2 时 J=1 恰好 100%。

## Grover-Long 搜索(精确,确定性 100%)⭐

见 `references/grover.md`。标准 Grover 在 N=8 这类不满足「整数旋转」时成功率<1;
Grover-Long 用**可调相位 φ**(而非固定 π)让 J 次迭代后成功率**恰为 1**。这是
「三比特搜一个态要 100% 命中」的正确解法。核心公式与 cp+cx 分解都在 references。

## QFT / VQE

- QFT:**用 build_qft 工具**(正/逆变换、可选末尾 SWAP),别手搓相位门;语义约定
  与何时才需要手写见 `references/qft.md`。
- **VQE / QAOA / 变分优化:见 `skill({"name":"variational"})`**。用 vqe_optimize 工具:你写参数化
  ansatz + 用 Pauli 串写哈密顿量,工具内部跑精确梯度 + BFGS 求最优参数与基态能量(求基态能量、
  Max-Cut 等都走它)。别自己写优化循环。

当用户同时需要绘图和采样时，使用同一份代码。核对比特序和测量分布。
同一测量基的相关性不足以证明纠缠。展示了图片后，除非用户另有要求，不重复绘制字符图或贴出代码。
对算法复杂度的结论先查 algorithm-index 和对应的参考条目。
