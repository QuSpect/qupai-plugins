# QFT / IQFT:用 build_qft 工具,别手搓

## 首选:build_qft 工具

需要量子傅里叶变换(或其逆)时,**直接调 `build_qft` 工具**,不要自己按公式拼
cp/h/swap 门——相位符号、比特序、SWAP 层这三处手搓极易出错:

```
build_qft(num_qubits=4)                      # 正向 QFT,name="qft"
build_qft(num_qubits=4, inverse=True)        # 逆变换 IQFT,name="iqft"
build_qft(num_qubits=4, include_swaps=False) # 省掉末尾 SWAP,输出为比特反序
```

返回 `{name, num_qubits, num_operations, qsal, qasm}`,上限 16 比特。`qasm` 能直接传给
`get_statevector` / `get_density_matrix` 的 `qasm` 参数;`run_sampling` 还要先在文本末尾补
`creg` 和 `measure` 语句:

```
creg c[4];
measure q -> c;
```

**QASM 里的 `cu1(λ) a,b` 就是受限子集的
`cp(λ, a, b)`**(导出时 cp 写成 cu1,导入时 cu1 还原为 cp),抄门序列时照此替换。
`import_qasm` 只解析,不运行。

## 语义约定(工具产出的线路)

- **小端序**(little-endian,QuSpect 约定):基态 |x⟩ 的比特 i 是 x 的第 i 位。
- **读 counts 要反转键**:键最左是 q0,而 q0 是 x 的最低位,所以 `y = int(key[::-1], 2)`;
  `get_statevector` 的下标 i 就是 x,不用反转。3 比特 `x(0)` 的键是 `'100'`,下标是 1。QPE 读数
  尤其要反转:T 门(相位 1/8)用 3 个计数比特和 `build_qft(inverse=True)` 得到 `{'100': 500}`,
  反转后 1/8 = 0.125 才对,直接读成 4/8 = 0.5 差 4 倍。
- 正向变换是**正相位** DFT:|x⟩ → (1/√N) Σ_y exp(+2πi·x·y/N) |y⟩,N = 2^n。
- 相位门层:对 target 比特先 `h`,再与每个更低位 control 加
  `cp(π/2^d, control, target)`,d 为位距;末尾 SWAP 层把比特序翻回自然序。
- `include_swaps=False` 时输出处于**比特反序**——在后续线路里自己按反序索引,
  常用于 QPE 这类可以吸收反序的场合,可省 n/2 个 SWAP。
- `inverse=True` 返回的是「所选门序列整体的伴随」:若同时 `include_swaps=False`,
  被取伴随的序列同样不含 SWAP。

## 什么时候仍要手写

只有当 QFT 需要**参数化/截断**(近似 QFT,丢弃小角度 cp)或嵌进受控版本时才
手写;此时先用 `build_qft` 的 `qasm` 输出对照你的门序,再改。验证手写结果:
对 |0…0⟩ 应给出均匀叠加(`run_sampling` 各基态概率相同),或用
`get_statevector` 对小规模逐振幅比对。
