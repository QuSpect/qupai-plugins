// The circuit of a local run as QuPai takes it. A script on this machine is free Python, which QuPai refuses, so the
// script saves its circuit as the OpenQASM 2.0 that QuSpect exports, and each statement becomes one gate call here.
// Only what a run on a real processor can repeat is translated: known gates with numeric angles, then every qubit
// measured once into the bit of its own number. Anything else gives nothing, and the card has no button.
const gates = {
  id: [0, 1], h: [0, 1], x: [0, 1], y: [0, 1], z: [0, 1], s: [0, 1], sdg: [0, 1], sx: [0, 1], sxdg: [0, 1], t: [0, 1], tdg: [0, 1],
  rx: [1, 1], ry: [1, 1], rz: [1, 1], p: [1, 1], u1: [1, 1], u2: [2, 1], u3: [3, 1],
  cx: [0, 2], cz: [0, 2], swap: [0, 2], cp: [1, 2], cu1: [1, 2, 'cp'], crx: [1, 2], cry: [1, 2], crz: [1, 2],
  rzz: [1, 2], rxx: [1, 2], ryy: [1, 2], cu3: [3, 2], ccx: [0, 3],
}
const number = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/
const reference = /^([a-z]\w*)\[(\d{1,3})\]$/

// QuPai reads at most 300 lines and 2000 syntax nodes, so the calls are chained, some to a line.
const perLine = 20, nodeLimit = 1900

export function circuitCode(qasm, limit = 64) {
  if (typeof qasm !== 'string' || qasm.length > 65536) return
  const statements = qasm.replace(/\/\/[^\n]*/g, '').split(';').map(s => s.trim())
  if (statements.shift() !== 'OPENQASM 2.0' || statements.pop() !== '') return
  const calls = [], measured = new Set()
  let nodes = 20
  let q, c
  // The number of the bit a name like q[2] gives, in its own register.
  const bit = (text, register) => {
    const found = reference.exec(text.trim())
    if (register && found?.[1] === register.name && Number(found[2]) < register.size) return Number(found[2])
  }
  for (const statement of statements) {
    if (statement === 'include "qelib1.inc"') continue
    const register = /^([qc])reg\s+([a-z]\w*)\[(\d{1,3})\]$/.exec(statement)
    if (register) {
      const made = { name: register[2], size: Number(register[3]) }
      if (register[1] === 'q' ? q : c) return
      if (register[1] === 'q') q = made
      else c = made
      continue
    }
    const measure = /^measure\s+(\S+)\s*->\s*(\S+)$/.exec(statement)
    if (measure) {
      const from = bit(measure[1], q), to = bit(measure[2], c)
      if (from === undefined || from !== to || measured.has(from)) return
      measured.add(from)
      continue
    }
    const call = /^([a-z]\w*)\s*(?:\(([^()]*)\))?\s+(.+)$/s.exec(statement)
    if (!call || measured.size) return
    const wires = call[3].split(',').map(text => bit(text, q))
    if (wires.includes(undefined) || new Set(wires).size !== wires.length) return
    if (call[1] === 'barrier') { calls.push('barrier(' + wires.join(', ') + ')'); nodes += 3 + wires.length; continue }
    const gate = Object.hasOwn(gates, call[1]) ? gates[call[1]] : undefined
    const angles = call[2] === undefined ? [] : call[2].split(',').map(text => text.trim())
    if (!gate || angles.length !== gate[0] || wires.length !== gate[1] || !angles.every(text => number.test(text) && Number.isFinite(Number(text)))) return
    calls.push((gate[2] ?? call[1]) + '(' + [...angles.map(Number), ...wires].join(', ') + ')')
    nodes += 3 + 3 * angles.length + wires.length
  }
  if (!q || q.size < 1 || q.size > limit || c?.size !== q.size || measured.size !== q.size) return
  calls.push('measure_all()')
  const lines = ['qc = QuantumCircuit()']
  for (let i = 0; i < calls.length; i += perLine) lines.push('qc.' + calls.slice(i, i + perLine).join('.'))
  if (nodes + 4 * lines.length > nodeLimit) return
  return lines.join('\n')
}
