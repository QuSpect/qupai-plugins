import test from 'node:test'
import assert from 'node:assert/strict'
import { circuitFiles, inlineCircuit } from '../shared/figure-data.js'
import { figureEvents } from '../adapters/dsh/web/figures.js'
import { sampleData } from '../shared/sampling.js'
import { distribution, tableText } from '../shared/distribution.js'

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><g filter="url(#shadow)"><text x="1" y="1">H</text></g></svg>'
const bell = { counts: { '11': 497, '00': 527 }, shots: 1024, seed: 0, num_clbits: 2,
  num_qubits: 2, truncated: false, sampling_metadata: { label: 'Bell', parameters: { beta: 0.31 } } }
const sample = (p = {}) => sampleData(JSON.stringify({ ...bell, ...p }), 'ideal')

test('circuit presentation accepts bounded SVG and known exports only', () => {
  assert.ok(inlineCircuit(svg))
  assert.deepEqual(circuitFiles({ svg, source: 'qc.h(0)', qasm: 'qasm', qsal: '{}', other: 'no' }),
    { svg, source: 'qc.h(0)', qasm: 'qasm', qsal: '{}' })
  assert.deepEqual(circuitFiles({ svg, source: '中'.repeat(90000) }), { svg })
  assert.equal(circuitFiles({svg:svg+' '.repeat(2097152)}), null)
})

test('external, active and incompatible diagrams never reach the image card', () => {
  for (const fragment of [
    '<script>alert(1)</script>', '<foreignObject/>', '<image href="external.svg"/>', '<rect onload="x"/>',
    '<use xlink:href="external.svg"/>', '<rect fill="url(https://invalid.test)"/>', '<!DOCTYPE a>',
    '<text style="font-weight:500"/>', '<g xmlns:other="x"/>', '<animate/>',
  ]) assert.equal(inlineCircuit(svg.replace('<g ', fragment+'<g ')), false, fragment)
  assert.equal(inlineCircuit('unstructured'), false)
  assert.equal(inlineCircuit(undefined), false)
})

test('sample metadata preserves a zero seed, count order and exact probabilities', () => {
  const value=sample()
  assert.equal(value.seed, 0)
  assert.equal(value.label, 'Bell')
  assert.deepEqual(value.parameters, [['beta',0.31]])
  assert.deepEqual(value.rows, [['00',527],['11',497]])
  assert.equal(tableText(value,','), 'state,count,probability\n00,527,0.5146484375\n11,497,0.4853515625')
  assert.equal(sample({ sampling_metadata:{label:'\u202efake',parameters:{a:'bad'}} }).label,undefined)
  assert.equal(sampleData('{"unrelated":true}', 'ideal'), null)
})

test('only complete histograms or explicitly truncated, non-normalized results are drawn', () => {
  for (const change of [
    {shots:0}, {shots:'1024'}, {counts:{'00':1025}}, {counts:{'00':12}},
    {counts:{'00':-1,'11':1025}}, {counts:{'00':1.5}}, {counts:{'0x':1024}},
    {counts:['bad']}, {num_clbits:3}, {counts:{'00':0},truncated:true}, {counts:null},
  ]) assert.equal(sample(change),null)
  const v = sample({counts:{'00':527},truncated:true})
  assert.ok(v.partial)
  assert.equal(v.total,527)
  assert.equal(v.shots,1024)
  assert.match(tableText(v,','),/0\.5146484375$/)
})

test('count and probability modes agree on the binomial one-sigma interval', () => {
  const b=sample()
  const c=distribution(b,false,false,true).bar(527)
  const p=distribution(b,true,false,true).bar(527)
  assert.equal(c.sigma, Math.sqrt(527 * 497 / 1024))
  assert.equal(c.sigma/1024,p.sigma)
  for(const v of [c,p])assert.ok(v.low<v.ratio && v.ratio<v.high && v.high<=1)
})

test('linear and logarithmic axes handle deterministic outcomes, sparse tails and full windows', () => {
  for (const v of [sample(),sample({counts:{'00':1024,'01':0}}),
    sample({counts:{'11':1},shots:1}),sample({counts:{'00':1,'01':999999},shots:1000000}),
    sample({counts:{'00':1},shots:1000000,truncated:true}),
    sample({counts:Object.fromEntries(Array.from({length:4096},(_,i)=>[i.toString(2).padStart(12,'0'),1])),shots:4096,num_clbits:12})]) {
    for(const prob of [true,false])for(const log of [true,false])for(const errors of [true,false]){
      const axis=distribution(v,prob,log,errors)
      assert.ok(axis.cap>axis.floor)
      assert.equal(axis.ticks[0][1],0)
      assert.equal(axis.ticks.at(-1)[1],1)
      for(const [,n] of v.rows) {
        const b=axis.bar(n)
        assert.ok(Number.isFinite(b.ratio) && b.low>=0 && b.low<=b.ratio && b.ratio<=b.high && b.high<=1)
        assert.equal(b.ratio>0,n>0)
      }
    }
  }
})

const start = {type:'turn/start', seq:1, data:{turn:1}}
const call = (id,tool,seq) => ({ type:'tool/call', seq, data:{turn:1,callId:id,name:'mcp__quspect__'+tool} })
const result = (id,meta,isError=false) => ({type:'tool/result', data:{turn:1, meta,
  message:{isError,source:{callId:id}, content:[{type:'text', text:JSON.stringify(bell)}, {type:'text',text:'untrusted note'}]}}})
function project(events) {
  let state
  const location = {kind:'turn',turn:{turn:1}}
  const context = {key:'turn-1:figures', id:'1', start:{event:start,location}}
  for (const [index, item] of [start, ...events].entries()) {
    const event = {seq:index+1, ...item}
    const match = figureEvents.match(event)
    if (!match) continue
    if (!state) assert.equal(match.role, 'start')
    state = match.role === 'start' ? figureEvents.start(context,{event}) : figureEvents.update({state},{event})
  }
  const node = figureEvents.buildViewNode({...context,state})
  if (node) {
    assert.equal(node.key,context.key)
    assert.equal(node.id,context.id)
    assert.equal(node.location,location)
    assert.equal(node.groupTree,'turn')
    assert.equal(node.visibility,'visible')
    assert.equal(node.kind,figureEvents.kind)
    assert.equal(node.target,'chat')
  }
  return node
}

function replay(events) { return project(events)?.data ?? [] }

test('empty and unrelated work never adds an extra row to the conversation', () => {
  assert.equal(project([]), null)
  assert.equal(project([result('skill-read'), result('loaded-tools')]), null)
  assert.equal(project([call('draw','render_circuit_svg',4),result('draw',null,true)]),null)
  assert.equal(figureEvents.buildViewNode({}),null)
})

test('a result keeps the same visible position from the first success through the closing explanation', () => {
  const meta={quspect:{kind:'circuit',version:1,files:{svg}}}
  const history=[result('skill'),result('loader'),call('draw','render_circuit_svg',4),{...result('draw',meta),seq:6}]
  assert.equal(project(history.slice(0,-1)),null)
  const live=project(history)
  assert.equal(live.anchorSeq,6)
  assert.deepEqual(live.data.map(item=>item.kind),['circuit'])
  const closing={type:'assistant/message',seq:14,data:{turn:1,text:'Summary'}}
  const full=project([...history,call('sample','run_sampling',9),{...result('sample'),seq:11},closing])
  assert.equal(full.key,live.key)
  assert.equal(full.anchorSeq,live.anchorSeq)
  assert.ok(full.anchorSeq < closing.seq)
  assert.deepEqual(full.data.map(item=>item.kind),['circuit','counts'])
})

test('failed results and legacy diagrams do not determine a later chart position', () => {
  const node=project([call('old','render_circuit_svg',2),result('old'),call('bad','run_sampling',5),
    result('bad',null,true),call('ok','run_sampling',7),{...result('ok'),seq:8}])
  assert.equal(node.anchorSeq,8)
  assert.deepEqual(node.data.map(item=>item.kind),['counts'])
})

test('ordered, deduplicated cards use recorded result blocks and never trust assistant output', () => {
  const diagram={quspect:{kind:'circuit',version:1,files:{svg}}}
  const events=[call('a','render_circuit_svg',3),call('b','run_sampling',5),result('b'),result('a',diagram),result('b')]
  const values=replay(events)
  assert.deepEqual(values.map(v=>v.kind),['circuit','counts'])
  assert.equal(values[0].files.svg,svg)
  assert.deepEqual(values[1].rows,sample().rows)
  assert.deepEqual(values,replay(events))
})

test('errors, unrelated, legacy file-only and other-turn calls do not create spurious figures', () => {
  const crossed=result('c')
  crossed.data.turn=2
  const events=[result('unknown'),call('a','render_circuit_svg',1),result('a'),call('b','solve_qubo',3),
    result('b'),call('c','run_sampling',5),crossed,result('c',null,true),{type:'assistant/message',data:{turn:1,text:JSON.stringify(bell)}}]
  assert.deepEqual(replay(events),[])
  const noisy=replay([call('n','run_noisy_sampling',1),result('n')])
  assert.equal(noisy[0].noisy,true)
})

test('an emulated run is charted in DSH with its chip, and a changed noise is never shown as the chip as calibrated', () => {
  const device = { device: 'x/Demo-1', name: 'Demo-1', qubits: 9, calibrated_at: '2026-01-02 03:04:05' }
  const run = { ...bell, emulated: true, device, estimated_fidelity: 0.9 }
  const emulated = p => sampleData(JSON.stringify({ ...run, ...p }), 'emulated')
  // A server before the noise options says nothing of them: the chip as calibrated.
  assert.deepEqual(emulated().chip, { name: 'Demo-1', example: false, day: '2026-01-02', scale: 1, overrides: [], fidelity: 0.9, changed: false })
  // An example chip says it is one and has no calibration day.
  assert.deepEqual(emulated({ device: { name: 'Example chip, 16 qubits', example: true, calibrated_at: null } }).chip,
    { name: 'Example chip, 16 qubits', example: true, day: undefined, scale: 1, overrides: [], fidelity: 0.9, changed: false })
  assert.equal(emulated().noisy, true)
  const changed = emulated({ as_calibrated: false, noise_scale: 2, calibration_overrides: { cz_fidelity: 0.999 } }).chip
  assert.deepEqual([changed.scale, changed.overrides, changed.changed], [2, [['cz_fidelity', 0.999]], true])
  // What it cannot read is dropped, but the run still counts as changed.
  const odd = emulated({ as_calibrated: false, noise_scale: 'x', calibration_overrides: { '<b>': 1 } }).chip
  assert.deepEqual([odd.scale, odd.overrides, odd.changed], [1, [], true])
  assert.equal(emulated({ device: { name: '\u202efake' } }).chip, undefined)
  // Only the emulator's own result names a chip.
  assert.equal(sampleData(JSON.stringify(run), 'ideal').chip, undefined)
  assert.equal(sampleData(JSON.stringify(run), 'noisy').chip, undefined)
  const event = result('e')
  event.data.message.content[0].text = JSON.stringify(run)
  const [figure] = replay([call('e', 'emulate_on_device', 1), event])
  assert.equal(figure.kind, 'counts')
  assert.equal(figure.chip.name, 'Demo-1')
  // This call carries no circuit code, so there is nothing to run on a processor.
  assert.equal(figure.run, undefined)
})

test('one local run draws its diagram and its counts, says it is local and has no hardware run without its circuit', () => {
  const local = { counts: bell.counts, shots: 1024, seed: 7, circuit: 'bell', num_qubits: 2, quspect: '0.6.4' }
  const shown = (meta, id = 'mine') => [{ ...call(id, 'show_result', 4), data: { ...call(id, 'show_result', 4).data, arguments: '{"code":"qc.h(0)"}' } },
    result(id, { quspect: { version: 1, kind: 'local', ...meta } })]
  const both = replay(shown({ files: { svg, source: 'qc.h(0)' }, counts: JSON.stringify(local) }))
  assert.deepEqual(both.map(f => [f.kind, f.id]), [['circuit', 'mine'], ['counts', 'mine:1']])
  assert.deepEqual(both[1].local, { version: '0.6.4' })
  assert.equal(both[1].circuit, 'bell')
  assert.equal(both[1].noisy, false)
  assert.equal(both[1].run, undefined)
  // The same result twice, as a replay gives it, is one set of cards.
  const once = shown({ counts: JSON.stringify(local) })
  assert.equal(replay([...once, once[1]]).length, 1)
  const [noisy] = replay(shown({ counts: JSON.stringify({ ...local, noise: 'depolarizing 1%' }) }))
  assert.deepEqual([noisy.noisy, noisy.method], [true, 'depolarizing 1%'])
  for (const field of ['chip', 'device', 'backend', 'emulated', 'hardware']) {
    assert.equal(replay(shown({ counts: JSON.stringify({ ...local, [field]: 'Demo-1' }) })).length, 0, field)
  }
  assert.equal(replay(shown({ files: { svg: svg.replace('<g ', '<script/><g ') } })).length, 0)
})
