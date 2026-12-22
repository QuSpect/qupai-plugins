"""Rank real chips for one circuit, on this machine: compile it on each chip's best-calibrated qubits and estimate its
fidelity from the published gate and readout fidelities. Needs quspect 0.6.4. Nothing is sent anywhere.
QuPilot's chip_calibration saves a copy of this file beside the calibrations it reads.

    from rank_chips import rank_chips
    rank_chips(qc, ["chip-1.json", "chip-2.json"])   # writes ranking.json

A chip calibrated more than a week before it was read comes below the online
chips with a recent calibration: it may have changed since.
A circuit with parameters is ranked once they are bound. Decay while a qubit waits is not counted, so a deep circuit
does worse on the chip than the estimate says.
"""
import json
import math
import statistics
from datetime import date
from importlib.metadata import version

from quspect.transpiler import CompilationTarget, transpile

BASIS = {"cz", "rz", "sx", "x"}  # rz takes no time and has no error on these chips


def calibration(chip):
    """Fidelities by dense index. None where the vendor published nothing; above 1 counts as 1."""
    index = {name: i for i, name in enumerate(chip["qubit_ids"])}
    known = lambda v: min(v, 1.0) if isinstance(v, (int, float)) and v > 0 else None
    single, readout = [None] * len(index), [None] * len(index)
    for m in chip["qubit_metrics"]:
        i = index[m["id"]]
        xeb = known(m.get("xeb_fidelity"))
        single[i] = xeb if xeb is not None else known(m.get("single_qubit_gate_fidelity"))
        ends = [known(m.get("readout_f0")), known(m.get("readout_f1"))]
        readout[i] = sum(ends) / 2 if None not in ends else None
    cz = {tuple(sorted((index[a], index[b]))): None for a, b in chip["couplings"]}
    for m in chip["coupler_metrics"]:
        pair = tuple(sorted(index[q] for q in m["qubits"]))
        if pair in cz:
            cz[pair] = known(m.get("cz_fidelity"))
    return single, readout, cz


def filled(values):
    """Missing figures take the chip's median, and are counted. None when the chip has none at all."""
    have = [v for v in values if v is not None]
    return statistics.median(have) if have else None


def regions(size, near, cz, readout, keep=12):
    """Connected groups of `size` qubits, grown from every qubit by the best coupler and readout."""
    found = {}
    for start in range(len(near)):
        group, score = [start], math.log(readout[start])
        while len(group) < size:
            grow = [(math.log(cz[tuple(sorted((a, b)))]) + math.log(readout[b]), b)
                    for a in group for b in near[a] if b not in group]
            if not grow:
                break
            gain, best = max(grow)
            group.append(best)
            score += gain
        if len(group) == size:
            found[tuple(sorted(group))] = max(score, found.get(tuple(sorted(group)), -math.inf))
    return sorted(found, key=found.get, reverse=True)[:keep]


def place(qc, chip):
    """The best placement found on one chip, as a row of the ranking, or a reason there is none."""
    single, readout, cz = calibration(chip)
    count = len(single)
    if qc.num_qubits > count:
        return None, f"{qc.num_qubits} qubits needed, {count} usable"
    middle = [filled(single), filled(readout), filled(cz.values())]
    if None in middle[:2] or (qc.num_qubits > 1 and middle[2] is None):
        return None, "the vendor published no fidelities to estimate from"
    f1 = [middle[0] if v is None else v for v in single]
    fr = [middle[1] if v is None else v for v in readout]
    f2 = {pair: middle[2] if v is None else v for pair, v in cz.items()}
    near = [[] for _ in range(count)]
    for a, b in f2:
        near[a].append(b)
        near[b].append(a)
    target = CompilationTarget.from_coupling_map(count, list(f2), native_gates=BASIS)
    best = None
    for group in regions(qc.num_qubits, near, f2, fr):
        part, physical = target.induced_subgraph(list(group))
        done = transpile(qc, part, optimization_level=2, seed=0)
        at = [physical[w] for w in done.wire_layout]
        log, pairs, assumed = 0.0, 0, set()
        for step in done.wire_circuit:
            where = tuple(sorted(at[q] for q in step.qubits))
            if step.is_measure:
                for q in where:
                    log += math.log(fr[q])
                    assumed |= {("readout", q)} if readout[q] is None else set()
            elif step.is_gate and len(where) == 2:
                log, pairs = log + math.log(f2[where]), pairs + 1
                assumed |= {("cz", where)} if cz[where] is None else set()
            elif step.is_gate and step.gate.name != "rz":
                log += math.log(f1[where[0]])
                assumed |= {("single", where[0])} if single[where[0]] is None else set()
        if best is None or log > best[0]:
            best = log, pairs, done.stats.depth, sorted(at), len(assumed)
    if best is None:
        return None, f"no {qc.num_qubits} connected qubits"
    log, pairs, depth, used, assumed = best
    return {"estimated_fidelity": round(math.exp(log), 6), "two_qubit_gates": pairs, "depth": depth,
            "physical_qubits": [chip["qubit_ids"][q] for q in used], "assumed": assumed}, None


def age(chip):
    """Days from the calibration to the reading, or None when the vendor gives no date."""
    try:
        start, end = (date.fromisoformat(chip[k][:10]) for k in ("calibrated_at", "read_at"))
    except (KeyError, TypeError, ValueError):
        return None
    return max(0, (end - start).days)


def rank_chips(qc, paths, out="ranking.json"):
    ranking, unplaced = [], []
    for path in paths:
        with open(path, encoding="utf-8") as f:
            chip = json.load(f)
        row, reason = place(qc, chip)
        if row is None:
            unplaced.append({"chip": chip["chip"], "reason": reason})
            continue
        state = {k: chip.get(k) for k in ("chip", "online", "queue", "idle_eta_seconds", "calibrated_at", "read_at")}
        ranking.append({**state, "calibration_age_days": age(chip), **row})
    ranking.sort(key=lambda r: (r["online"] is False, (r["calibration_age_days"] or 0) > 7, -r["estimated_fidelity"]))
    result = {"circuit": qc.name, "num_qubits": qc.num_qubits, "quspect": version("quspect"),
              "ranking": ranking, "unplaced": unplaced}
    with open(out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False)
    return result
