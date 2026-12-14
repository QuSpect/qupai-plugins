# 本地环境中的脉冲包络(quspect.pulse)

`quspect.pulse` 是 envelopes-qc 0.1.5 扩展模块的 C++ 重写:类名、签名一致,采样值与序列化字节逐位相同。
本地环境中用它设计、采样、画图、分析包络,并让照 envelopes-qc 写的代码在装不上 envelopes-qc 的地方运行。
## 约定

- 时间单位就是 `WaveCache(resolution)` 的单位(通常 ns),频率是它的倒数(GHz)。
- 调制因子是 exp(i(−2π·df·t + phase)),注意 df 前的负号。`amp` 以 float32 存。
- 实包络采样得 float32,复包络(DRAG、混频后、乘复数)得 complex64。`env.start()`、`env.end()`、
  `env.is_complex()`、`env.copy()` 对所有包络都有。

## 包络类型

| 类 | 构造参数 | 形状与范围 |
| --- | --- | --- |
| `Gaussian` | `(t0, w, amp)` | 中心 t0、半高全宽 w,截断在 t0 ± 3w |
| `GaussianDRAG` | `(t0, w, amp, coef, df, phase)` | [G + i·coef·dG/dt]·exp(i(−2π·df·t + phase)),范围同上,复数 |
| `CosineDRAG` | `(t0, w, amp, coef, df, phase)` | 升余弦(全宽 w,[t0 − w/2, t0 + w/2])加 DRAG 与调制,复数 |
| `Rect` | `(t0, tlen, amp)` | [t0, t0 + tlen) 上的矩形 |
| `Flattop` | `(t0, tlen, w_left, w_right, amp)` | 矩形两边沿各与高斯核卷积,[t0 − 3w_left, t0 + tlen + 3w_right] |
| `RippleRect` | `(t0, tlen, amp, w, ripple0, ripple1, ripple2, ripple3)` | 高斯平滑矩形加四个正弦纹波项,两端各外延 3w |
| `Triangle` | `(t0, tlen, amp, fall)` | [t0, t0 + tlen) 线性斜坡,`fall=True` 从 amp 降到 0 |
| `PowerSineCosine` | `(t0, tlen, amp, m, n, k, phase)` | sin(kπt/T + phase)^m · cos(kπt/T + phase)^n,m、n 为整数 |
| `GaussianXPower` | `(t0, w, amp, m)` | 高斯 × (t − t0)^m |
| `Custom` | `(start, dt, data)` | 任意实/复采样(间隔 dt),线性插值到采样网格,end = start + len·dt |

`EnvSum`、`EnvShift`、`EnvMix`、`MixExp`、`RealEnvProd`、`COMPLEXEnvProd` 是组合节点,没有构造函数
(`TypeError: No constructor defined`),只由下面的运算和函数产生。

## 组合

- `a + b` → `EnvSum`;`env + 0` 返回 env 本身,所以内置 `sum()` 可用;加非零常数报 `ValueError`。
  `s += env` 原地追加。包络之间不能相乘(`TypeError`)。
- `env * c`:实数得 `RealEnvProd`,复数得 `COMPLEXEnvProd`(单精度存)。`env >> dt` 平移(`EnvShift`)。
- `mix(env, df, phase, dynamical)`:边带混频。`True` 时载波相位按绝对时间(t=0 为零);`False` 时相位
  跟着包络走——**先 mix 再平移或 `align`**,每个副本的载波在自己的原点归零;先平移再 mix 则与 `True` 相同。
- `align(env, dt, amp=None)`:在偏移 `dt` 处放副本,可带实(float32)或复(complex64)幅度,比 Python 里
  逐个平移相加快得多。0.6.3 起普通复数数组(complex128)也按复幅度处理;0.6.2 及以前它走实数重载,
  只发 `ComplexWarning`,虚部被丢掉,`1j` 变成 0,那个脉冲直接消失,那时必须写 `dtype=np.complex64`。
- `split(env, starts, ends)`:把和式的项分进已排序的块;每项必须整个落在某块里,否则
  `RuntimeError: Block can not cover the envelope!`;空块得零长度 `Rect`。

## 采样

`decode_envelope(env, WaveCache(res))` 返回 `(t_start, wave)`,样点在绝对网格 n·res 上,数组是新的,
改它不影响缓存。不给窗口时从 `env.start()` 起,末尾多一两个点;给窗口 `decode_envelope(env, wc, start, end)`
时长度为 (end − start)/res,不足处补零。返回的 `t_start` 只是 `start` 舍入到 1e-5,**不对齐网格**,第一个
样点是离 `start` 最近的格点:窗口起点取 res 的整数倍,时间轴就是 `t_start + res * np.arange(n)`。
同一分辨率复用一个 `WaveCache`(它按形状缓存基波形)。

```python
import numpy as np
from quspect.pulse import (CosineDRAG, Custom, Flattop, Gaussian, GaussianDRAG, GaussianXPower, PowerSineCosine,
                           Rect, RippleRect, Triangle, WaveCache, decode_envelope)

envs = {
    "Gaussian": Gaussian(0, 10, 1.0),
    "GaussianDRAG": GaussianDRAG(0, 10, 1.0, 0.5, 0.0, 0.0),
    "CosineDRAG": CosineDRAG(0, 20, 1.0, 0.5, 0.0, 0.0),
    "Rect": Rect(0, 50, 1.0),
    "Flattop": Flattop(0, 100, 4, 4, 0.3),
    "RippleRect": RippleRect(0, 100, 0.5, 2, 0.01, 0.0, 0.0, 0.0),
    "Triangle": Triangle(0, 20, 1.0, True),
    "PowerSineCosine": PowerSineCosine(0, 40, 1.0, 2, 0, 1.0, 0.0),
    "GaussianXPower": GaussianXPower(0, 10, 1.0, 1),
    "Custom": Custom(0.0, 2.0, np.array([0.0, 0.5, 1.0, 0.5, 0.0])),
}
wc = WaveCache(0.5)
for name, env in envs.items():
    t0, w = decode_envelope(env, wc)
    print(f"{name:15s} [{env.start():6.1f}, {env.end():6.1f}) complex={env.is_complex()!s:5s} "
          f"{w.dtype} n={w.size:3d} peak={np.abs(w).max():.3f}")

t0, w = decode_envelope(envs["Rect"], wc, -10.0, 60.0)  # 窗口 [-10, 60),起点在网格上
t = t0 + 0.5 * np.arange(w.size)
print("window:", t0, w.size, "nonzero from", t[w > 0][0], "to", t[w > 0][-1])
```

## 例:DRAG 的 I/Q 与频谱

`GaussianDRAG` 在 df=0、phase=0 时 I 是高斯,Q 是 coef·dI/dt。按 numpy FFT 的约定,DRAG 的频谱是高斯谱
乘 |1 − 2π·f·coef|,在 f = 1/(2π·coef) 处为零、在 −f 处加倍;选 coef 时据此对准要压低的跃迁,符号以设备
的混频约定为准。

```python
import matplotlib.pyplot as plt
import numpy as np
from quspect.pulse import Gaussian, GaussianDRAG, WaveCache, decode_envelope, mix

res, coef = 0.25, 2.0
wc = WaveCache(res)
drag = GaussianDRAG(0, 10, 1.0, coef, 0.0, 0.0)
t0, w = decode_envelope(drag, wc, -40.0, 40.0)
_, g = decode_envelope(Gaussian(0, 10, 1.0), wc, -40.0, 40.0)
t = t0 + res * np.arange(w.size)
print(f"max |I - G| = {np.max(np.abs(w.real - g)):.1e}, "
      f"max |Q - coef*dG/dt| = {np.max(np.abs(w.imag - coef * np.gradient(g.astype(float), res))):.1e}")

f = np.fft.fftfreq(4096, res)
ratio = np.abs(np.fft.fft(w, 4096)) / np.abs(np.fft.fft(g, 4096))
for f0 in (1 / (2 * np.pi * coef), -1 / (2 * np.pi * coef)):
    k = np.argmin(np.abs(f - f0))
    print(f"f = {f[k]:+.4f} GHz: |S_drag / S_gauss| = {ratio[k]:.3f}")

_, ws = decode_envelope(mix(drag, 0.1, 0.0, True), wc, -40.0, 40.0)  # 100 MHz 边带
fig, ax = plt.subplots(2, 1, figsize=(7, 5), sharex=True)
ax[0].plot(t, w.real, label="I"), ax[0].plot(t, w.imag, label="Q = coef dI/dt")
ax[1].plot(t, ws.real, label="I"), ax[1].plot(t, ws.imag, label="Q")
ax[0].set_title("GaussianDRAG, w=10 ns, coef=2 ns"), ax[1].set_title("mix(df=0.1 GHz)")
for a in ax:
    a.set_ylabel("amplitude"), a.legend(loc="upper right")
ax[1].set_xlabel("t (ns)")
fig.tight_layout()
fig.savefig("drag_iq.png", dpi=120)
```

## 例:序列、分块与序列化

X90 后接 Y90(复幅度 1j = 相位 +90°),先混频再 `align` 让每个副本的载波各自归零,加一个读出 `Flattop`,
按时间分块,再做序列化往返。`serialization` 与 envelopes-qc 0.1.5 字节兼容,共享子树只存一次;
所有包络也能 `pickle`。

```python
import pickle
import warnings
import numpy as np
from quspect.pulse import Flattop, GaussianDRAG, WaveCache, align, decode_envelope, deserialization, mix, serialization, split

wc = WaveCache(0.5)
x90 = GaussianDRAG(0, 10, 0.5, 0.5, 0.0, 0.0)
offsets = np.array([0.0, 40.0])
phases = np.array([1, 1j], dtype=np.complex64)  # 必须 complex64
xy = align(x90, offsets, phases)

def sample(env, t):
    t0, w = decode_envelope(env, wc, -40.0, 320.0)
    return complex(w[int(round((t - t0) / 0.5))])

with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    wrong = align(x90, offsets, np.array([1, 1j]))  # complex128:0.6.3 起虚部保留(以前被丢掉)
print("Y90 peak:", sample(xy, 40.0), "| with complex128 amps:", sample(wrong, 40.0),
      [type(c.message).__name__ for c in caught])

drive = align(mix(x90, 0.13, 0.0, False), offsets, phases)  # 每个副本的载波在自己的中心归零
print("carrier at copy centres:", np.round([sample(drive, 0.0), sample(drive, 40.0)], 3))
seq = drive + Flattop(100.0, 200.0, 2.0, 2.0, 0.3)
print(seq, f"[{seq.start()}, {seq.end()})")
for block in split(seq, np.array([-40.0, 90.0]), np.array([80.0, 320.0])):
    print("  block", block, f"[{block.start()}, {block.end()})")

data = serialization(seq)
back = deserialization(data)
_, a = decode_envelope(seq, wc, -40.0, 320.0)
_, b = decode_envelope(back, wc, -40.0, 320.0)
print(len(data), "bytes; same bytes:", serialization(back) == data, "same samples:", np.array_equal(a, b),
      "pickle:", np.array_equal(decode_envelope(pickle.loads(pickle.dumps(seq)), wc, -40.0, 320.0)[1], a))
```

先检查本地 Python 包和资源限制。使用独立的工作区脚本计算并核对结果，说明版本和数据来源。
