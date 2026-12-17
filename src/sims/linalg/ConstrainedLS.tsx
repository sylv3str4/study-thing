import { useState } from 'react'
import { Coordinates, Line, Mafs, MovablePoint, Point, Text, Vector, type vec } from 'mafs'
import Slider, { fmt, SimError, SimFrame } from '../Slider'
import { constrainedLS } from './constrainedLS.math'

type Props = { c?: number[]; d?: number; b?: number[] }

const is2 = (v: unknown) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)

export default function ConstrainedLS({ c = [1, 1], d = 2, b = [1, 3] }: Props) {
  const [bp, setB] = useState<vec.Vector2>(() => (is2(b) ? [b[0], b[1]] : [0, 0]))
  const [dv, setD] = useState(d)
  if (!is2(c) || !is2(b) || !Number.isFinite(d)) return <SimError message="c and b must be 2-vectors and d a number" />
  const r = constrainedLS(c, dv, bp)
  // A point on cᵀx = d and the line's direction.
  const cc = c[0] * c[0] + c[1] * c[1]
  const p0: vec.Vector2 = [(dv * c[0]) / cc, (dv * c[1]) / cc]

  return (
    <SimFrame
      title="Least squares with one equality constraint: drag b"
      controls={
        <>
          <Slider label="d" value={dv} min={-5} max={5} step={0.1} onChange={setD} />
        </>
      }
      readout={
        'x' in r ? (
          <>
            x̂ = [{fmt(r.x[0], 3)}, {fmt(r.x[1], 3)}] · z = {fmt(r.z, 3)} · ‖x̂ − b‖² = {fmt((r.x[0] - bp[0]) ** 2 + (r.x[1] - bp[1]) ** 2, 3)}
          </>
        ) : (
          r.error
        )
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-5, 5], y: [-5, 5] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {'x' in r && (
          <>
            <Line.ThroughPoints point1={p0} point2={[p0[0] - c[1], p0[1] + c[0]]} color="var(--ink-faint)" />
            <Line.Segment point1={bp} point2={r.x} color="var(--ink-faint)" style="dashed" />
            <Vector tail={r.x} tip={[r.x[0] + 2 * (r.x[0] - bp[0]), r.x[1] + 2 * (r.x[1] - bp[1])]} color="var(--correct)" />
            <Text x={r.x[0] + 2 * (r.x[0] - bp[0])} y={r.x[1] + 2 * (r.x[1] - bp[1])} attach="e" color="var(--correct)">2(x̂ − b)</Text>
            <Point x={r.x[0]} y={r.x[1]} color="var(--wrong)" />
            <Text x={r.x[0]} y={r.x[1]} attach="sw" color="var(--wrong)">x̂</Text>
          </>
        )}
        <Text x={bp[0]} y={bp[1]} attach="ne" color="var(--accent)">b</Text>
        <MovablePoint point={bp} color="var(--accent)" onMove={setB} />
      </Mafs>
    </SimFrame>
  )
}
