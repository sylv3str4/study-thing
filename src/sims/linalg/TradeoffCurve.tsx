import { useState } from 'react'
import { Coordinates, Mafs, Plot, Point, Text } from 'mafs'
import Slider, { fmt, SimError, SimFrame } from '../Slider'
import { objectives, xhat } from './tradeoffCurve.math'

type Props = { p?: number[]; q?: number[] }

const is2 = (v: unknown) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)

export default function TradeoffCurve({ p = [2, 4], q = [0, 0] }: Props) {
  const [k, setK] = useState(0) // λ = 10^k
  if (!is2(p) || !is2(q)) return <SimError message="p and q must be 2-vectors" />
  const lambda = 10 ** k
  const x = xhat(p, q, lambda)
  const [j1, j2] = objectives(p, q, lambda)
  const D = Math.max(objectives(p, q, 0)[1], 1e-9) // ‖p−q‖², the largest J on the curve
  const lam = (t: number) => 10 ** t
  const box = (a: number[], b: number[]) => [Math.min(a[0], b[0]) - 1, Math.max(a[0], b[0]) + 1, Math.min(a[1], b[1]) - 1, Math.max(a[1], b[1]) + 1]
  const [x0, x1, y0, y1] = box(p, q)

  return (
    <SimFrame
      title="Regularization trade-off: minimize J₁ + λJ₂"
      controls={<Slider label="λ (log scale)" value={k} min={-2} max={2} step={0.01} onChange={setK} format={(v) => fmt(10 ** v, 3)} />}
      readout={
        <>
          λ = {fmt(lambda, 3)} · x̂ = [{fmt(x[0], 3)}, {fmt(x[1], 3)}] · J₁ = {fmt(j1, 3)}, J₂ = {fmt(j2, 3)}
          {D <= 1e-9 && <div>p = q: both objectives are 0 for every λ</div>}
        </>
      }
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Mafs pan={false} height={300} viewBox={{ x: [x0, x1], y: [y0, y1] }} preserveAspectRatio={false}>
            <Coordinates.Cartesian subdivisions={false} />
            <Plot.Parametric xy={(t) => xhat(p, q, lam(t))} domain={[-2, 2]} color="var(--ink-faint)" />
            <Point x={p[0]} y={p[1]} color="var(--accent)" />
            <Text x={p[0]} y={p[1]} attach="ne" color="var(--accent)">p</Text>
            <Point x={q[0]} y={q[1]} color="var(--correct)" />
            <Text x={q[0]} y={q[1]} attach="ne" color="var(--correct)">q</Text>
            <Point x={x[0]} y={x[1]} color="var(--wrong)" />
            <Text x={x[0]} y={x[1]} attach="se" color="var(--wrong)">x̂</Text>
          </Mafs>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Mafs pan={false} height={300} viewBox={{ x: [0, 1.1 * D], y: [0, 1.1 * D] }} preserveAspectRatio={false}>
            <Coordinates.Cartesian subdivisions={false} />
            <Plot.Parametric xy={(t) => objectives(p, q, lam(t))} domain={[-2, 2]} color="var(--connect)" />
            <Point x={j1} y={j2} color="var(--wrong)" />
            <Text x={0.95 * D} y={0.05 * D} attach="n">J₁</Text>
            <Text x={0.05 * D} y={0.95 * D} attach="e">J₂</Text>
          </Mafs>
        </div>
      </div>
    </SimFrame>
  )
}
