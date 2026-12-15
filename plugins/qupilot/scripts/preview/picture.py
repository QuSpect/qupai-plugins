"""Lays out the detail picture from data.json, h2.json and grover.svg, in English and Chinese.

    python3 picture.py

Writes hero-en.html and hero-zh.html. Open each in a Chromium browser at device scale 2 and capture the
element #card with a transparent background, as docs/preview.png and docs/preview.zh.png (1920 pixels wide).
"""
import json
import math
import os
import re
data = json.load(open("data.json")); h2 = json.load(open("h2.json"))
circuit = open("grover.svg").read()
circuit = re.sub(r'<svg([^>]*?)width="[\d.]+" height="[\d.]+"', r'<svg\1width="100%"', circuit, count=1)
icon = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "icon.svg")).read()
icon = re.sub(r"<svg ", '<svg width="22" height="22" ', icon, count=1)
BLUE, ORANGE, INK, MUTED, EDGE, GRID = "#5b8cff", "#e09a5b", "#e6edf7", "#8fa0b8", "#22304a", "#1b2740"

def noise_chart(t):
    shots = data["ghz"]["shots"]; ideal, noisy = data["ghz"]["ideal"], data["ghz"]["noisy"]
    states = sorted(noisy, key=lambda s: -noisy[s])[:4]
    w, row, left = 256, 30, 44
    out = []
    for i, s in enumerate(states):
        y = 8 + i * row
        a, b = ideal.get(s, 0) / shots, noisy[s] / shots
        scale = (w - left - 46) / 0.52
        out.append(f'<text x="0" y="{y+13}" fill="{MUTED}" font-size="11.5" font-family="ui-monospace,Menlo,monospace">{s}</text>')
        out.append(f'<rect x="{left}" y="{y}" width="{max(a*scale,0.8):.1f}" height="8" rx="2" fill="{BLUE}"/>')
        out.append(f'<rect x="{left}" y="{y+10}" width="{max(b*scale,0.8):.1f}" height="8" rx="2" fill="{ORANGE}"/>')
        out.append(f'<text x="{w}" y="{y+8}" text-anchor="end" fill="{MUTED}" font-size="10">{a*100:.1f}%</text>')
        out.append(f'<text x="{w}" y="{y+18.5}" text-anchor="end" fill="{INK}" font-size="10">{b*100:.1f}%</text>')
    return f'<svg width="{w}" height="{4+4*row}" viewBox="0 0 {w} {4+4*row}">{"".join(out)}</svg>'

def vqe_chart(t):
    w, h, l, r, top, bot = 256, 146, 40, 8, 6, 36
    xs = [p["r"] for p in h2]; lo, hi = -1.16, -0.56
    X = lambda v: l + (v - xs[0]) / (xs[-1] - xs[0]) * (w - l - r)
    Y = lambda e: top + (hi - e) / (hi - lo) * (h - top - bot)
    out = []
    for e in (-1.1, -0.9, -0.7):
        out.append(f'<line x1="{l}" x2="{w-r}" y1="{Y(e):.1f}" y2="{Y(e):.1f}" stroke="{GRID}"/><text x="{l-6}" y="{Y(e)+3.5:.1f}" text-anchor="end" fill="{MUTED}" font-size="10">{e:.1f}</text>')
    for v in (0.5, 1.0, 1.5, 2.0, 2.5):
        out.append(f'<text x="{X(v):.1f}" y="{h-20}" text-anchor="middle" fill="{MUTED}" font-size="10">{v:.1f}</text>')
    path = lambda k: "M" + "L".join(f"{X(p['r']):.1f} {Y(min(p[k], hi)):.1f}" for p in h2 if p[k] <= hi + 0.02)
    out.append(f'<path d="{path("hf")}" fill="none" stroke="{MUTED}" stroke-width="1.25" stroke-dasharray="4 3"/>')
    out.append(f'<path d="{path("fci")}" fill="none" stroke="{BLUE}" stroke-width="1.5" stroke-opacity="0.55"/>')
    out += [f'<circle cx="{X(p["r"]):.1f}" cy="{Y(p["vqe"]):.1f}" r="2.6" fill="{BLUE}"/>' for p in h2]
    out.append(f'<text x="{w-r}" y="{Y(-0.705)-7:.1f}" text-anchor="end" fill="{MUTED}" font-size="10">{t["hf"]}</text>')
    out.append(f'<text x="{w-r}" y="{Y(-1.11):.1f}" text-anchor="end" fill="{BLUE}" font-size="10.5">{t["vqe"]}</text>')
    out.append(f'<text x="{(l+w-r)/2}" y="{h-3}" text-anchor="middle" fill="{MUTED}" font-size="10">{t["axis"]}</text>')
    return f'<svg width="{w}" height="{h+2}" viewBox="0 0 {w} {h+2}">{"".join(out)}</svg>'

def cut_chart(t):
    m = data["maxcut"]; n, spins = m["n"], m["spins"]
    w, h, cx, cy, R = 256, 124, 128, 62, 50
    pos = [(cx + R * math.sin(2 * math.pi * i / n), cy - R * math.cos(2 * math.pi * i / n)) for i in range(n)]
    out = []
    for a, b in m["edges"]:
        cut = spins[a] != spins[b]
        extra = "" if cut else 'stroke-dasharray="3 4" stroke-opacity="0.7"'
        out.append(f'<line x1="{pos[a][0]:.1f}" y1="{pos[a][1]:.1f}" x2="{pos[b][0]:.1f}" y2="{pos[b][1]:.1f}" stroke="{BLUE if cut else MUTED}" stroke-width="{2 if cut else 1.25}" {extra}/>')
    for i, (x, y) in enumerate(pos):
        fill = BLUE if spins[i] > 0 else "#0d1524"
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9.5" fill="{fill}" stroke="{BLUE if spins[i] > 0 else ORANGE}" stroke-width="2"/><text x="{x:.1f}" y="{y+3.5:.1f}" text-anchor="middle" fill="{INK}" font-size="9.5" font-weight="600">{i}</text>')
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">{"".join(out)}</svg>'

T = {
 "en": dict(tag="Run with the open-source QuSpect SDK", a="Grover search", a2="3 qubits, 2 iterations", chip=f"marked state 101 found in {data['grover']['counts']['101']/data['grover']['shots']*100:.1f}% of 1,024 shots",
            b="Noise", b2="GHZ state, 4 qubits", ideal="ideal", noisy="depolarizing noise", c="Chemistry", c2="H₂ energy by VQE", hf="Hartree-Fock", vqe="VQE on the exact curve", axis="bond length (Å), energy in Hartree",
            d="Optimization", d2="Max-Cut, 8 nodes", cut=f"cuts {data['maxcut']['cut']} of {len(data['maxcut']['edges'])} edges, the optimum"),
 "zh": dict(tag="由开源 QuSpect SDK 运行得到", a="Grover 搜索", a2="3 个量子比特，2 次迭代", chip=f"1024 次采样中 {data['grover']['counts']['101']/data['grover']['shots']*100:.1f}% 找到目标态 101",
            b="噪声", b2="GHZ 态，4 个量子比特", ideal="理想", noisy="去极化噪声", c="化学", c2="用 VQE 计算 H₂ 能量", hf="Hartree-Fock", vqe="VQE 与精确解重合", axis="键长（Å），能量单位 Hartree",
            d="优化", d2="最大割，8 个节点", cut=f"割开 {len(data['maxcut']['edges'])} 条边中的 {data['maxcut']['cut']} 条，为最优解"),
}
for lang, t in T.items():
    html = f'''<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box}}body{{margin:0;background:transparent;font:13px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",sans-serif;color:{INK}}}
#card{{width:960px;padding:16px 18px 18px;background:#0d1524;border:1px solid {EDGE};border-radius:18px}}
header{{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}}
.brand{{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:650}}.brand span{{color:{MUTED};font-weight:500}}
.tag{{color:{MUTED};font-size:12px}}
.panel{{min-width:0;overflow:hidden;background:#111c2e;border:1px solid {EDGE};border-radius:12px;padding:10px 14px 12px}}
.head{{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}}.head b{{font-size:13.5px}}.head i{{font-style:normal;color:{MUTED};font-size:12px}}
.chip{{margin-left:auto;color:{BLUE};font-size:12px;border:1px solid {EDGE};border-radius:999px;padding:2px 10px;background:#0d1524}}
.row{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}}
.key{{display:flex;gap:14px;color:{MUTED};font-size:11px;margin-top:6px}}.key u{{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;text-decoration:none}}
.note{{color:{MUTED};font-size:11.5px;margin-top:4px;text-align:center}}
</style><div id="card">
<header><div class="brand">{icon}QuPilot <span>· QuSpect</span></div><div class="tag">{t["tag"]}</div></header>
<div class="panel"><div class="head"><b>{t["a"]}</b><i>{t["a2"]}</i><div class="chip">{t["chip"]}</div></div>{circuit}</div>
<div class="row">
<div class="panel"><div class="head"><b>{t["b"]}</b><i>{t["b2"]}</i></div>{noise_chart(t)}<div class="key"><span><u style="background:{BLUE}"></u>{t["ideal"]}</span><span><u style="background:{ORANGE}"></u>{t["noisy"]}</span></div></div>
<div class="panel"><div class="head"><b>{t["c"]}</b><i>{t["c2"]}</i></div>{vqe_chart(t)}</div>
<div class="panel"><div class="head"><b>{t["d"]}</b><i>{t["d2"]}</i></div>{cut_chart(t)}<div class="note">{t["cut"]}</div></div>
</div></div>'''
    open(f"hero-{lang}.html", "w").write(html)
print("ok")
