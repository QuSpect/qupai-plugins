---
name: circuit-recipes
description: QuSpect circuits for Bell and GHZ states, Grover search, Grover-Long and QFT.
---

**默认在本机运行，是否登录 QuPai 都一样。** 按 `sandbox-sdk` 写一个 QuSpect 脚本，运行后用 `show_result` 展示线路图和计数，
再简要解读。本机能算的不送到 QuPai，也不为此要求登录。QFT 用 `build_qft_circuit`。
下文的线上工具（用短名）只在本机不能运行 QuSpect，或用户要求用 QuPai 时使用；输入格式两边相同。看芯片误差的影响或上真机，
读 quspect-api 和 real-chips。不要在对话中索取或读取密钥、密码或授权码。
引用文件的相对路径从本技能所在的目录起算。

# 量子算法配方

本机脚本和线上工具可用同一份线路代码（quspect-api 的受限语法是完整 SDK 的子集）。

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

- QFT:**本机用 `quspect.algorithms.build_qft_circuit`,线上用 `build_qft` 工具**(正/逆变换、可选末尾 SWAP),别手搓相位门;语义约定
  与何时才需要手写见 `references/qft.md`。
- **VQE / QAOA / 变分优化:见 `skill({"name":"variational"})`**。你写参数化
  ansatz + 用 Pauli 串写哈密顿量,用本机的 `vqe` 函数(或线上的 `vqe_optimize`)跑精确梯度 + BFGS 求最优参数与基态能量(求基态能量、
  Max-Cut 等都走它)。

当用户同时需要绘图和采样时，使用同一份代码。核对比特序和测量分布。
同一测量基的相关性不足以证明纠缠。展示了图片后，除非用户另有要求，不重复绘制字符图或贴出代码。
对算法复杂度的结论先查 algorithm-index 和对应的参考条目。
