import { useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Point, Polygon, Text, useMovablePoint, Vector } from 'mafs'
import { norm, realEigen, type M2, type V2 } from './math'
import { descent, fValue, grad, levelCurve, minimizer, sym } from './hyperplaneGradient.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Mode = 'halfspace' | 'gradient' | 'descent'
type Props = { mode?: Mode; a?: number[]; b?: number; H?: number[][]; c?: number[] }

const C1 = 'var(--accent)'
const C2 = 'var(--wrong)'
const C3 = 'var(--correct)'
const isV2 = (v: unknown): v is V2 => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)
const vec = (v: V2) => `[${fmt(v[0], 3)}, ${fmt(v[1], 3)}]`

export default function HyperplaneGradient({ mode = 'halfspace', a = [1, 2], b = 2, H = [[2, 0], [0, 6]], c = [0, 0] }: Props) {
  if (!['halfspace', 'gradient', 'descent'].includes(mode)) return <SimError message={`unknown mode "${mode}"`} />
  if (!isV2(a) || !isV2(c) || !Number.isFinite(b)) return <SimError message="a and c must be 2-vectors and b a number" />
  if (!Array.isArray(H) || H.length !== 2 || !H.every(isV2)) return <SimError message="H must be a 2×2 matrix" />
  return mode === 'halfspace' ? <Halfspace a={a} b={b} /> : <Quadratic H={H as M2} c={c} descentMode={mode === 'descent'} />
}

function Halfspace({ a, b: b0 }: { a: V2; b: number }) {
  const p = useMovablePoint(a, { color: C1 })
  const [b, setB] = useState(b0)
  const n: V2 = [p.x, p.y]
  const len = norm(n)
  const ok = len > 1e-6
  // Point on the line closest to the origin, the line direction, and the unit normal.
  const p0: V2 = ok ? [(b * n[0]) / len ** 2, (b * n[1]) / len ** 2] : [0, 0]
  const d: V2 = [-n[1] / len, n[0] / len]
  const u: V2 = [n[0] / len, n[1] / len]
  const L = 30
  const at = (s: number, t: number): V2 => [p0[0] + s * d[0] - t * u[0], p0[1] + s * d[1] - t * u[1]]
  return (
    <SimFrame
      title="Hyperplane aᵀx = b and halfspace aᵀx ≤ b: drag a"
      controls={<Slider label="b" value={b} min={-5} max={5} step={0.1} onChange={setB} />}
      readout={
        ok ? (
          <>a = {vec(n)}, b = {fmt(b, 3)} · distance from origin |b|/‖a‖ = {fmt(Math.abs(b) / len, 3)} · shaded: aᵀx ≤ b</>
        ) : (
          <>a = 0: no hyperplane (aᵀx = 0 for every x, so the halfspace is {b >= 0 ? 'all of ℝ²' : 'empty'})</>
        )
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {ok && (
          <>
            <Polygon points={[at(-L, 0), at(L, 0), at(L, L), at(-L, L)]} color={C1} fillOpacity={0.15} weight={0} />
            <Line.ThroughPoints point1={p0} point2={[p0[0] + d[0], p0[1] + d[1]]} color={C2} />
          </>
        )}
        <Vector tip={n} color={C1} />
        <Text x={n[0]} y={n[1]} attach="ne" color={C1}>a</Text>
        {p.element}
      </Mafs>
    </SimFrame>
  )
}

function Quadratic({ H, c, descentMode }: { H: M2; c: V2; descentMode: boolean }) {
  const x = useMovablePoint([2, 1], { color: 'var(--connect)' })
  const [alpha, setAlpha] = useState(0.3)
  const x0: V2 = [x.x, x.y]
  const g = grad(H, c, x0)
  const f0 = fValue(H, c, x0)
  const xs = minimizer(H, c)
  const eig = realEigen(sym(H))
  const pd = !!xs && eig.length === 2 && eig[1].value > 1e-12
  const fmin = xs ? fValue(H, c, xs) : 0
  // Six levels whose ellipses have equally spaced semi-major axes up to 4.
  const kmax = pd ? 8 * eig[1].value : 0
  const levels = [1, 2, 3, 4, 5, 6].map((i) => kmax * (i / 6) ** 2)
  const through = pd ? levelCurve(H, c, f0 - fmin) : null
  const gn = norm(g)
  const run = descentMode ? descent(H, c, x0, alpha) : null

  return (
    <SimFrame
      title={descentMode ? 'Gradient descent x ← x − α∇f: drag the start' : 'Gradient ∇f = Hx + c is perpendicular to the contour: drag x₀'}
      controls={descentMode && <Slider label="α (step size)" value={alpha} min={0.01} max={0.5} step={0.01} onChange={setAlpha} />}
      readout={
        <>
          <div>x₀ = {vec(x0)} · f(x₀) = {fmt(f0, 3)} · ∇f(x₀) = {vec(g)}</div>
          {!pd && <div>H is not positive definite: f has no minimum, so no elliptical contours are drawn</div>}
          {run && (
            <div>
              α = {fmt(alpha, 2)} · {run.converges ? `converges: ‖∇f‖ < 10⁻³ after ${run.steps} steps` : 'diverges: ‖∇f‖ never drops below 10⁻³'}
              {pd && ` · stable iff α < 2/λmax = ${fmt(2 / eig[0].value, 3)}`}
            </div>
          )}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {pd &&
          levels.map((k) => {
            const xy = levelCurve(H, c, k)
            return xy && <Plot.Parametric key={k} xy={xy} domain={[0, 2 * Math.PI]} color="var(--ink-faint)" weight={1} />
          })}
        {through && <Plot.Parametric xy={through} domain={[0, 2 * Math.PI]} color={C3} style="dashed" />}
        {xs && <Point x={xs[0]} y={xs[1]} color={C3} />}
        {run ? (
          run.path.slice(1).map((q, i) => (
            <g key={i}>
              <Line.Segment point1={run.path[i]} point2={q} color={C2} weight={2} />
              <Point x={q[0]} y={q[1]} color={C2} />
            </g>
          ))
        ) : (
          gn > 1e-9 && (
            <>
              {/* Arrow fixed at length 1.5 so it stays on screen; the readout has the true ∇f. */}
              <Vector tail={x0} tip={[x0[0] + (1.5 * g[0]) / gn, x0[1] + (1.5 * g[1]) / gn]} color={C2} />
              <Text x={x0[0] + (1.5 * g[0]) / gn} y={x0[1] + (1.5 * g[1]) / gn} attach="ne" color={C2}>∇f</Text>
            </>
          )
        )}
        {x.element}
      </Mafs>
    </SimFrame>
  )
}
