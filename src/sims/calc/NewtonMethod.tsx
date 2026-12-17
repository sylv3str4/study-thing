import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Point, useMovablePoint } from 'mafs'
import { compileFn } from './math'
import { newton } from './newton.math'
import { yRange } from './criticalPoints.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

const sub = (n: number) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[+c])
const MAX_STEPS = 20

export default function NewtonMethod({ fn = 'x^2-2', x1 = 1 }: { fn?: string; x1?: number }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const start = useMovablePoint([x1, 0], { constrain: 'horizontal', color: '#a33b1b' })
  const [steps, setSteps] = useState(0)
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />
  const { xs, status } = newton(f, start.x, steps)
  const last = xs.length
  const statusText = {
    running: steps === 0 ? 'Press "Next step" to draw the first tangent.' : `f(x${sub(last)}) = ${fmt(f(xs[last - 1]), 6)}`,
    converged: `converged to x ≈ ${fmt(xs[last - 1], 8)}`,
    flat: `f′(x${sub(last)}) = 0: the tangent is horizontal, so Newton's method stops.`,
    diverged: `diverged: the iterates run away (or leave the domain of f).`,
  }[status]
  const ended = status !== 'running' || steps >= MAX_STEPS
  return (
    <SimFrame
      title={`Newton's method on f(x) = ${fn}`}
      controls={
        <>
          <Slider label="x₁" value={start.x} min={x1 - 4} max={x1 + 4} onChange={(v) => { start.setPoint([v, 0]); setSteps(0) }} />
          <button onClick={() => setSteps((s) => s + 1)} disabled={ended}>Next step</button>
          <button onClick={() => setSteps(0)}>Reset</button>
        </>
      }
      readout={
        <>
          <div>{xs.map((x, i) => `x${sub(i + 1)} = ${fmt(x, 6)}`).join(' · ')}</div>
          <div>{statusText}</div>
        </>
      }
    >
      <Mafs pan={false} height={320} viewBox={{ x: [x1 - 4, x1 + 4], y: yRange(f, x1 - 4, x1 + 4) }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        <Plot.OfX y={f} />
        {xs.slice(0, -1).map((x, i) => (
          <g key={i}>
            <Line.Segment point1={[x, 0]} point2={[x, f(x)]} color="#999" style="dashed" />
            <Line.Segment point1={[x, f(x)]} point2={[xs[i + 1], 0]} color="#1b7f3b" />
            <Point x={x} y={f(x)} color="#1b7f3b" />
          </g>
        ))}
        {xs.slice(1).map((x, i) => <Point key={i} x={x} y={0} color="#2457c5" />)}
        {start.element}
      </Mafs>
    </SimFrame>
  )
}
