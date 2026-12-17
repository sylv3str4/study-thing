import { useState } from 'react'
import { Coordinates, Mafs, Plot, Point, Text, useMovablePoint, Vector } from 'mafs'
import { apply, type M2, type V2 } from './math'
import { ballPoint, maxStretch, opNorm, pnorm } from './normBall.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Props = { mode?: 'vector' | 'matrix'; matrix?: number[][] }

const C1 = 'var(--accent)'
const C2 = 'var(--wrong)'
const pLabel = (p: number) => (p === Infinity ? '∞' : fmt(p, 2))
const isM2 = (m: unknown): m is M2 => Array.isArray(m) && m.length === 2 && m.every((r) => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite))

export default function NormBall({ mode = 'vector', matrix = [[1, 2], [0, 2]] }: Props) {
  if (mode === 'vector') return <VectorMode />
  if (!isM2(matrix)) return <SimError message="matrix must be 2×2 with numeric entries" />
  return <MatrixMode A={matrix} />
}

function VectorMode() {
  const pt = useMovablePoint([1, 1], { color: C2 })
  const [pSlider, setP] = useState(2)
  const [inf, setInf] = useState(false)
  const p = inf ? Infinity : pSlider
  const x: V2 = [pt.x, pt.y]
  return (
    <SimFrame
      title="Unit p-balls: drag x"
      controls={
        <>
          <Slider label="p" value={pSlider} min={1} max={10} step={0.1} onChange={setP} />
          <button aria-pressed={inf} onClick={() => setInf(!inf)}>{inf ? 'p = ∞ (on)' : 'p = ∞ (off)'}</button>
        </>
      }
      readout={
        <>
          <div>x = [{fmt(x[0], 3)}, {fmt(x[1], 3)}]</div>
          <div>‖x‖₁ = {fmt(pnorm(x, 1), 4)}, ‖x‖₂ = {fmt(pnorm(x, 2), 4)}, ‖x‖∞ = {fmt(pnorm(x, Infinity), 4)}</div>
          <div>p = {pLabel(p)}: ‖x‖ₚ = {fmt(pnorm(x, p), 4)}</div>
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-2, 2], y: [-2, 2] }}>
        <Coordinates.Cartesian subdivisions={false} />
        <Plot.Parametric xy={(t) => ballPoint(t, p)} domain={[0, 2 * Math.PI]} color={C1} minSamplingDepth={10} />
        <Vector tip={x} color={C2} />
        {pt.element}
      </Mafs>
    </SimFrame>
  )
}

const CLOSED = { 1: 'max abs column sum', 2: 'σ₁', [Infinity]: 'max abs row sum' } as Record<number, string>

function MatrixMode({ A }: { A: M2 }) {
  const [p, setP] = useState(2)
  const best = maxStretch(A, p)
  const exact = opNorm(A, p)
  const Ax = apply(A, best.x)
  const r = Math.max(1.5, ...[1, 2, Infinity].map((q) => opNorm(A, q))) + 0.5
  return (
    <SimFrame
      title="Induced matrix norm: how far A stretches the unit p-ball"
      controls={[1, 2, Infinity].map((q) => (
        <button key={q} aria-pressed={p === q} onClick={() => setP(q)}>p = {pLabel(q)}</button>
      ))}
      readout={
        <>
          <div>p = {pLabel(p)}: sampled max ‖Ax‖ₚ = {fmt(best.value, 4)} at x = [{fmt(best.x[0], 3)}, {fmt(best.x[1], 3)}]</div>
          <div>closed form ‖A‖ₚ = {fmt(exact, 4)} ({CLOSED[p]})</div>
          {exact < 1e-9 && <div>A = 0: the whole ball collapses to the origin</div>}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-r, r], y: [-r, r] }}>
        <Coordinates.Cartesian subdivisions={false} />
        <Plot.Parametric xy={(t) => ballPoint(t, p)} domain={[0, 2 * Math.PI]} color={C1} minSamplingDepth={10} />
        <Plot.Parametric xy={(t) => apply(A, ballPoint(t, p))} domain={[0, 2 * Math.PI]} color={C2} minSamplingDepth={10} />
        <Vector tip={best.x} color={C1} />
        <Vector tip={Ax} color={C2} />
        <Point x={Ax[0]} y={Ax[1]} color={C2} />
        <Text x={best.x[0]} y={best.x[1]} attach="sw" color={C1}>x*</Text>
        <Text x={Ax[0]} y={Ax[1]} attach="ne" color={C2}>Ax*</Text>
      </Mafs>
    </SimFrame>
  )
}
