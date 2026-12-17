import { useMemo, useState } from 'react'
import { Coordinates, Mafs, Plot, Point } from 'mafs'
import { compileFn } from './math'
import { criticalPoints, D1_TOL, D2_TOL, deriv, deriv2, signIntervals, yRange } from './criticalPoints.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

const LO = -4
const HI = 4
const SIGN_COLOR = { 1: 'var(--correct)', [-1]: 'var(--wrong)', 0: 'var(--ink-faint)' } as Record<number, string>

function SignBar({ label, g, tol }: { label: string; g: (x: number) => number; tol: number }) {
  const W = 600
  const sx = (x: number) => ((x - LO) / (HI - LO)) * W
  return (
    <svg viewBox={`0 0 ${W + 40} 22`} width="100%" role="img" aria-label={`sign of ${label}: green positive, red negative`}>
      <text x={0} y={15} fontSize={13}>{label}</text>
      {signIntervals(g, LO, HI, tol).map((s, i) => (
        <g key={i}>
          <rect x={40 + sx(s.from)} y={4} width={sx(s.to) - sx(s.from)} height={14} style={{ fill: SIGN_COLOR[s.sign] }} opacity={0.7} />
          <text x={40 + (sx(s.from) + sx(s.to)) / 2} y={15} fontSize={12} style={{ fill: 'var(--paper)' }} textAnchor="middle">
            {s.sign > 0 ? '+' : s.sign < 0 ? '−' : ''}
          </text>
        </g>
      ))}
    </svg>
  )
}

const list = (ps: { x: number; y: number }[]) => (ps.length ? ps.map((p) => `(${fmt(p.x, 3)}, ${fmt(p.y, 3)})`).join(', ') : 'none')

export default function CriticalPoints({ fn = 'x^3-3x' }: { fn?: string }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const cp = useMemo(() => (f ? criticalPoints(f, LO, HI) : null), [f])
  const [x, setX] = useState(0)
  if (!f || !cp) return <SimError message={`can't parse f(x) = ${fn}`} />
  const special = [...cp.maxima, ...cp.minima, ...cp.inflections]
  const d1 = deriv(f, x)
  const d2 = deriv2(f, x)
  const fp = (t: number) => deriv(f, t)
  const fpp = (t: number) => deriv2(f, t)
  return (
    <SimFrame
      title={`Critical points of f(x) = ${fn} on [${LO}, ${HI}]`}
      controls={<Slider label="x" value={x} min={LO} max={HI} step={0.05} onChange={setX} />}
      readout={
        <>
          <div>local max: {list(cp.maxima)} · local min: {list(cp.minima)} · inflection: {list(cp.inflections)}</div>
          <div>
            at x = {fmt(x)}: f′ ≈ {fmt(d1, 3)} so f is {d1 > 1e-6 ? 'increasing' : d1 < -1e-6 ? 'decreasing' : 'flat'}; f″ ≈ {fmt(d2, 3)} so f is{' '}
            {d2 > 1e-4 ? 'concave up' : d2 < -1e-4 ? 'concave down' : 'at a possible inflection'}
          </div>
        </>
      }
    >
      <Mafs pan={false} height={300} viewBox={{ x: [LO, HI], y: yRange(f, LO, HI, special.map((p) => p.y)) }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        <Plot.OfX y={f} />
        {cp.maxima.map((p, i) => <Point key={`M${i}`} x={p.x} y={p.y} color="var(--wrong)" />)}
        {cp.minima.map((p, i) => <Point key={`m${i}`} x={p.x} y={p.y} color="var(--correct)" />)}
        {cp.inflections.map((p, i) => <Point key={`i${i}`} x={p.x} y={p.y} color="var(--connect)" />)}
        {Number.isFinite(f(x)) && <Point x={x} y={f(x)} color="var(--ink-faint)" />}
      </Mafs>
      <SignBar label="f′" g={fp} tol={D1_TOL} />
      <SignBar label="f″" g={fpp} tol={D2_TOL} />
    </SimFrame>
  )
}
