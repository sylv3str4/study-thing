import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Point, Polygon, Polyline } from 'mafs'
import { compileFn } from './math'
import { accumulate, integrate } from './accumulation.math'
import { deriv, yRange } from './criticalPoints.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Props = { fn?: string; a?: number; tail?: boolean }
type V2 = [number, number]

const span = (lo: number, hi: number, n = 200) => Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n)
const finitePts = (xs: number[], ys: number[]) => xs.map((x, i): V2 => [x, ys[i]]).filter(([, y]) => Number.isFinite(y))

export default function Accumulation({ fn = 'x^2', a = 0, tail = false }: Props) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [x, setX] = useState(a + 2)
  const [logT, setLogT] = useState(1) // tail mode: t = a + 10^logT − 1, so the slider reaches t − a ≈ 10⁴
  const lo = a - 1
  const hi = a + 4
  const table = useMemo(() => {
    if (!f || tail) return null
    const xs = span(lo, hi)
    return { xs, gs: accumulate(f, a, xs) }
  }, [f, tail, a, lo, hi])
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />

  if (tail) {
    const t = a + 10 ** logT - 1
    const ts = span(0, logT, 120).map((v) => a + 10 ** v - 1)
    const G = finitePts(ts, accumulate(f, a, ts))
    const gt = integrate(f, a, t)
    const gy = G.map(([, y]) => y)
    return (
      <SimFrame
        title={`Improper integral: ∫ from ${a} to t of ${fn} as t grows`}
        controls={<Slider label="t" value={logT} min={0.01} max={4} step={0.01} onChange={setLogT} format={(v) => fmt(a + 10 ** v - 1, 2)} />}
        readout={<>∫ from {a} to t = {fmt(t, 2)} of f = {fmt(gt, 6)}</>}
      >
        <Mafs pan={false} key={logT} height={280} viewBox={{ x: [a, t], y: [Math.min(0, ...gy) - 0.1, Math.max(0.1, ...gy) * 1.15] }} preserveAspectRatio={false}>
          <Coordinates.Cartesian />
          {G.length > 1 && <Polyline points={G} color="var(--accent)" />}
          {Number.isFinite(gt) && <Point x={t} y={gt} color="var(--wrong)" />}
        </Mafs>
      </SimFrame>
    )
  }

  const { xs, gs } = table!
  const fx = f(x)
  const gx = integrate(f, a, x)
  const gPrime = deriv((s) => integrate(f, a, s), x)
  const shade: V2[] = [[a, 0], ...span(a, x, 80).map((s): V2 => [s, f(s)]).filter(([, y]) => Number.isFinite(y)), [x, 0]]
  return (
    <SimFrame
      title={`Accumulation g(x) = ∫ from ${a} to x of ${fn}`}
      controls={<Slider label="x" value={x} min={lo} max={hi} step={0.01} onChange={setX} />}
      readout={<>g({fmt(x)}) = {fmt(gx)} · slope of g there ≈ {fmt(gPrime)} · f({fmt(x)}) = {fmt(fx)}, so g′ = f</>}
    >
      <Mafs pan={false} height={220} viewBox={{ x: [lo, hi], y: yRange(f, lo, hi, [0]) }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {shade.length > 2 && <Polygon points={shade} color="var(--accent)" fillOpacity={0.25} strokeOpacity={0} />}
        <Plot.OfX y={f} />
        {Number.isFinite(fx) && <Point x={x} y={fx} />}
      </Mafs>
      <Mafs pan={false} height={220} viewBox={{ x: [lo, hi], y: yRange((s) => gs[Math.round(((s - lo) / (hi - lo)) * 200)], lo, hi, [0]) }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        <Polyline points={finitePts(xs, gs)} color="var(--connect)" />
        {Number.isFinite(gx) && Number.isFinite(gPrime) && <Line.PointSlope point={[x, gx]} slope={gPrime} color="var(--correct)" />}
        {Number.isFinite(gx) && <Point x={x} y={gx} color="var(--connect)" />}
      </Mafs>
    </SimFrame>
  )
}
