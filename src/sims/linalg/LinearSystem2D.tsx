import { useState } from 'react'
import { Coordinates, Line, Mafs, Point, Text, useMovablePoint, Vector } from 'mafs'
import { apply, norm, type M2, type V2 } from './math'
import { classify } from './linearSystem2D.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Props = { A?: number[][]; y?: number[]; mode?: 'rows' | 'columns' }

const C1 = 'var(--accent)'
const C2 = 'var(--wrong)'
const C3 = 'var(--correct)'
const C4 = 'var(--connect)'
const isV2 = (v: unknown): v is V2 => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)
const vec = (v: V2) => `[${fmt(v[0], 3)}, ${fmt(v[1], 3)}]`

export default function LinearSystem2D({ A = [[2, 1], [1, 3]], y = [5, 10], mode = 'rows' }: Props) {
  if (mode !== 'rows' && mode !== 'columns') return <SimError message={`unknown mode "${mode}"`} />
  if (!Array.isArray(A) || A.length !== 2 || !A.every(isV2) || !isV2(y)) return <SimError message="A must be 2×2 and y a 2-vector" />
  return <Inner A={A as M2} y={y} mode={mode} />
}

function Inner({ A: A0, y: y0, mode }: { A: M2; y: V2; mode: 'rows' | 'columns' }) {
  // All points exist in both modes: hooks must run the same number of times.
  const r1 = useMovablePoint(A0[0], { color: C1 })
  const r2 = useMovablePoint(A0[1], { color: C2 })
  const c1 = useMovablePoint([A0[0][0], A0[1][0]], { color: C1 })
  const c2 = useMovablePoint([A0[0][1], A0[1][1]], { color: C2 })
  const yp = useMovablePoint(y0, { color: C4 })
  const [ys, setYs] = useState<V2>(y0)
  const [x, setX] = useState<V2>([1, 1])
  const R = Math.max(5, Math.abs(y0[0]), Math.abs(y0[1])) + 1
  const view = { x: [-R, R] as [number, number], y: [-R, R] as [number, number] }

  if (mode === 'rows') {
    const rows: V2[] = [[r1.x, r1.y], [r2.x, r2.y]]
    const A: M2 = [rows[0], rows[1]]
    const sol = classify(A, ys)
    const line = (a: V2, b: number, color: string, i: number) => {
      const n = norm(a)
      if (n < 1e-9) return null
      const p: V2 = [(b * a[0]) / n ** 2, (b * a[1]) / n ** 2]
      return <Line.ThroughPoints key={i} point1={p} point2={[p[0] - a[1], p[1] + a[0]]} color={color} />
    }
    const zero = rows.map((a, i) => (norm(a) < 1e-9 ? i + 1 : 0)).filter(Boolean)
    return (
      <SimFrame
        title="Row picture: each equation aᵢᵀx = yᵢ is a line; drag the normals aᵢ"
        controls={
          <>
            <Slider label="y₁" value={ys[0]} min={-10} max={10} step={0.1} onChange={(v) => setYs([v, ys[1]])} />
            <Slider label="y₂" value={ys[1]} min={-10} max={10} step={0.1} onChange={(v) => setYs([ys[0], v])} />
          </>
        }
        readout={
          <>
            <div>a₁ = {vec(rows[0])}, a₂ = {vec(rows[1])}, y = {vec(ys)}</div>
            <div>
              {sol.kind === 'unique' ? `unique solution x = ${vec(sol.x)}` : sol.kind === 'none' ? 'no solution (parallel)' : 'infinitely many (same line)'}
              {zero.length > 0 && ` · row ${zero.join(' and ')} is zero, so it draws no line`}
            </div>
          </>
        }
      >
        <Mafs pan={false} height={360} viewBox={view}>
          <Coordinates.Cartesian subdivisions={false} />
          {line(rows[0], ys[0], C1, 0)}
          {line(rows[1], ys[1], C2, 1)}
          {sol.kind === 'unique' && <Point x={sol.x[0]} y={sol.x[1]} color={C3} />}
          <Vector tip={rows[0]} color={C1} />
          <Vector tip={rows[1]} color={C2} />
          <Text x={r1.x} y={r1.y} attach="ne" color={C1}>a₁</Text>
          <Text x={r2.x} y={r2.y} attach="ne" color={C2}>a₂</Text>
          {r1.element}
          {r2.element}
        </Mafs>
      </SimFrame>
    )
  }

  const a1: V2 = [c1.x, c1.y]
  const a2: V2 = [c2.x, c2.y]
  const A: M2 = [[a1[0], a2[0]], [a1[1], a2[1]]]
  const yv: V2 = [yp.x, yp.y]
  const Ax = apply(A, x)
  const mid: V2 = [x[0] * a1[0], x[0] * a1[1]]
  const sol = classify(A, yv)
  return (
    <SimFrame
      title="Column picture: reach y with x₁a₁ + x₂a₂; drag a₁, a₂ and y"
      controls={
        <>
          <Slider label="x₁" value={x[0]} min={-4} max={4} step={0.05} onChange={(v) => setX([v, x[1]])} />
          <Slider label="x₂" value={x[1]} min={-4} max={4} step={0.05} onChange={(v) => setX([x[0], v])} />
        </>
      }
      readout={
        <>
          <div>Ax = x₁a₁ + x₂a₂ = {vec(Ax)} · y = {vec(yv)} · residual ‖Ax − y‖ = {fmt(norm([Ax[0] - yv[0], Ax[1] - yv[1]]), 3)}</div>
          <div>
            {sol.kind === 'unique'
              ? `exact solution x = ${vec(sol.x)}`
              : sol.kind === 'none'
                ? 'no exact solution: y is not in the span of a₁ and a₂'
                : 'infinitely many exact solutions: y is on the line spanned by a₁ and a₂'}
          </div>
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={view}>
        <Coordinates.Cartesian subdivisions={false} />
        <Vector tip={a1} color={C1} opacity={0.5} />
        <Vector tip={a2} color={C2} opacity={0.5} />
        <Text x={a1[0]} y={a1[1]} attach="se" color={C1}>a₁</Text>
        <Text x={a2[0]} y={a2[1]} attach="nw" color={C2}>a₂</Text>
        <Vector tip={mid} color={C1} weight={4} />
        <Vector tail={mid} tip={Ax} color={C2} weight={4} />
        <Line.Segment point1={Ax} point2={yv} color="var(--ink-faint)" style="dashed" />
        <Text x={yv[0]} y={yv[1]} attach="ne" color={C4}>y</Text>
        {c1.element}
        {c2.element}
        {yp.element}
      </Mafs>
    </SimFrame>
  )
}
