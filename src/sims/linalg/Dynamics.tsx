import { useState } from 'react'
import { Coordinates, Line, Mafs, Point, Polyline, useMovablePoint } from 'mafs'
import { classify, DT, eig2, iterate, PRESETS, type Complex, type Mode, type Preset } from './dynamics.math'
import { realEigen, type M2, type V2 } from './math'
import Slider, { fmt, SimFrame, SimError } from '../Slider'

type Props = { preset?: Preset; A?: number[][]; mode?: Mode }

const showZ = (z: Complex) => (Math.abs(z.im) < 1e-12 ? fmt(z.re, 3) : `${fmt(z.re, 3)} ${z.im < 0 ? '−' : '+'} ${fmt(Math.abs(z.im), 3)}i`)

export default function Dynamics({ preset, A, mode = 'discrete' }: Props) {
  const M = A ?? PRESETS[preset ?? 'sink']
  const x0 = useMovablePoint([1, 1], { color: 'var(--wrong)' })
  const [steps, setSteps] = useState(20)

  const n = Array.isArray(M) ? M.length : 0
  if (n < 2 || !M.every((r) => Array.isArray(r) && r.length === n && r.every(Number.isFinite)))
    return <SimError message="A must be a square n×n matrix of numbers with n ≥ 2 (or a known preset)" />

  const stepsSlider = <Slider label="steps" value={steps} min={1} max={50} step={1} onChange={setSteps} />

  if (n > 2) {
    const xs = iterate(M, Array(n).fill(1 / n), steps, mode, true)
    const x = xs.at(-1)!
    const prev = xs.at(-2)!
    const converged = x.every((v, i) => Math.abs(v - prev[i]) < 1e-6)
    return (
      <SimFrame
        title={`Power iteration: x_{t+1} = A x_t (${n}×${n})`}
        controls={stepsSlider}
        readout={
          <>
            <div>x_{steps} = [{x.map((v) => fmt(v, 4)).join(', ')}] (normalized to sum 1)</div>
            <div>{converged ? 'Converged to the dominant eigenvector.' : 'Not converged yet: add steps.'}</div>
          </>
        }
      >
        <svg width={60 * n} height={170} role="img" aria-label="bar chart of normalized x_t">
          {x.map((v, i) => (
            <g key={i}>
              <rect x={60 * i + 10} y={140 - 130 * Math.min(Math.abs(v), 1)} width={40} height={130 * Math.min(Math.abs(v), 1)} style={{ fill: 'var(--accent)' }} />
              <text x={60 * i + 30} y={158} textAnchor="middle" fontSize={12}>{i + 1}</text>
            </g>
          ))}
        </svg>
      </SimFrame>
    )
  }

  const e = eig2(M)
  const { radius, stable } = classify(e, mode)
  // continuous: each step is 10 RK4 substeps, so 50 steps reaches t = 25
  const traj = iterate(M, [x0.x, x0.y], mode === 'discrete' ? steps : steps * 10, mode) as V2[]
  const finite = traj.filter((p) => p.every((v) => Number.isFinite(v) && Math.abs(v) < 1e6))
  const eigLines = e[0].im === 0 ? realEigen(M as M2) : []

  return (
    <SimFrame
      title={mode === 'discrete' ? 'Discrete dynamics x_{t+1} = A x_t: drag x₀' : 'Continuous dynamics ẋ = A x: drag x₀'}
      controls={stepsSlider}
      readout={
        <>
          <div>λ = {showZ(e[0])}, {showZ(e[1])}</div>
          <div>
            {mode === 'discrete' ? 'spectral radius ρ' : 'max Re λ'} = {fmt(radius, 4)}: {stable ? 'stable' : 'unstable'}
          </div>
          {mode === 'continuous' && <div>t = {fmt(steps * 10 * DT, 2)} (RK4, dt = {DT})</div>}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {eigLines.map((p, i) => <Line.ThroughPoints key={i} point1={[0, 0]} point2={p.vector} color="var(--connect)" style="dashed" />)}
        {finite.length > 1 && <Polyline points={finite} color="var(--accent)" />}
        {mode === 'discrete' && finite.slice(1).map((p, i) => <Point key={i} x={p[0]} y={p[1]} color="var(--accent)" />)}
        {x0.element}
      </Mafs>
    </SimFrame>
  )
}
