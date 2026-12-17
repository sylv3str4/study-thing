import { useState } from 'react'
import { Coordinates, Line, Mafs, Polygon, Text, useMovablePoint, Vector } from 'mafs'
import { norm, type V2 } from './math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Show = 'sum' | 'scale' | 'dot' | 'angle' | 'projection' | 'cs'
type Props = { x?: number[]; y?: number[]; show?: Show[] }

const C1 = 'var(--accent)'
const C2 = 'var(--wrong)'
const isV2 = (v: unknown): v is V2 => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)
const vec = (v: V2) => `[${fmt(v[0], 3)}, ${fmt(v[1], 3)}]`

export default function VectorPlayground({ x = [2, 1], y = [1, 2], show = ['sum', 'dot', 'angle'] }: Props) {
  if (!isV2(x) || !isV2(y)) return <SimError message="x and y must each be a list of 2 numbers" />
  return <Playground x0={x} y0={y} show={show} />
}

function Playground({ x0, y0, show }: { x0: V2; y0: V2; show: Show[] }) {
  const px = useMovablePoint(x0, { color: C1 })
  const py = useMovablePoint(y0, { color: C2 })
  const [alpha, setAlpha] = useState(1.5)
  const x: V2 = [px.x, px.y]
  const y: V2 = [py.x, py.y]
  const d = x[0] * y[0] + x[1] * y[1]
  const nx = norm(x)
  const ny = norm(y)
  const yZero = ny < 1e-9
  const theta = (Math.acos(Math.max(-1, Math.min(1, d / (nx * ny)))) * 180) / Math.PI
  const k = d / (ny * ny)
  const proj: V2 = [k * y[0], k * y[1]]
  const s: V2 = [x[0] + y[0], x[1] + y[1]]
  const bound = nx * ny
  const ratio = bound > 0 ? Math.abs(d) / bound : 1

  return (
    <SimFrame
      title="Vectors: drag x and y"
      controls={show.includes('scale') && <Slider label="α" value={alpha} min={-2} max={2} step={0.1} onChange={setAlpha} />}
      readout={
        <>
          <div>x = {vec(x)}, y = {vec(y)}</div>
          {show.includes('sum') && <div>x + y = {vec(s)}</div>}
          {show.includes('scale') && <div>αx = {vec([alpha * x[0], alpha * x[1]])}</div>}
          {show.includes('dot') && <div>xᵀy = {fmt(d, 3)}, ‖x‖₂ = {fmt(nx, 3)}, ‖y‖₂ = {fmt(ny, 3)}</div>}
          {show.includes('angle') && <div>θ = {yZero ? 'undefined (y = 0)' : nx < 1e-9 ? 'undefined (x = 0)' : `${fmt(theta, 1)}°`}</div>}
          {show.includes('projection') && (
            <div>projection of x onto span(y) = {yZero ? 'undefined (y = 0)' : `${vec(proj)}, residual = ${vec([x[0] - proj[0], x[1] - proj[1]])}`}</div>
          )}
          {show.includes('cs') && (
            <div>
              <div>|xᵀy| = {fmt(Math.abs(d), 3)} ≤ ‖x‖‖y‖ = {fmt(bound, 3)}{bound - Math.abs(d) <= 0.01 * bound ? ' · equal (parallel)' : ''}</div>
              <div role="meter" aria-label="|xᵀy| as a fraction of ‖x‖‖y‖" aria-valuemin={0} aria-valuemax={1} aria-valuenow={ratio} style={{ background: 'var(--fill)', height: 10, width: '100%' }}>
                <div style={{ background: 'var(--connect)', height: '100%', width: `${ratio * 100}%` }} />
              </div>
            </div>
          )}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {show.includes('sum') && (
          <>
            <Polygon points={[[0, 0], x, s, y]} color="var(--ink-faint)" fillOpacity={0.1} weight={1} />
            <Vector tip={s} color="var(--correct)" />
            <Text x={s[0]} y={s[1]} attach="ne" color="var(--correct)">x+y</Text>
          </>
        )}
        {show.includes('scale') && <Vector tip={[alpha * x[0], alpha * x[1]]} color="var(--connect)" opacity={0.7} />}
        {show.includes('projection') && !yZero && (
          <>
            <Line.ThroughPoints point1={[0, 0]} point2={y} color="var(--ink-faint)" style="dashed" />
            <Vector tip={proj} color="var(--correct)" />
            <Line.Segment point1={proj} point2={x} color="var(--connect)" style="dashed" />
          </>
        )}
        <Vector tip={x} color={C1} />
        <Vector tip={y} color={C2} />
        <Text x={x[0]} y={x[1]} attach="se" color={C1}>x</Text>
        <Text x={y[0]} y={y[1]} attach="nw" color={C2}>y</Text>
        {px.element}
        {py.element}
      </Mafs>
    </SimFrame>
  )
}
