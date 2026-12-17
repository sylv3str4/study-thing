import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Polygon, useMovablePoint } from 'mafs'
import { compileFn } from './math'
import { arcLength, areaBetween, polygonLength, shellVolume, washerVolume } from './areaBetween.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Mode = 'area' | 'washer' | 'shell' | 'arc'
type P = [number, number]

export default function AreaBetween({ f: fSrc = 'x', g: gSrc = 'x^2', a = 0, b = 1, mode = 'area' }: { f?: string; g?: string; a?: number; b?: number; mode?: Mode }) {
  const f = useMemo(() => compileFn(fSrc), [fSrc])
  const g = useMemo(() => compileFn(gSrc), [gSrc])
  const [n, setN] = useState(4)
  const slice = useMovablePoint([(a + b) / 2, 0], { constrain: ([x]) => [Math.min(b, Math.max(a, x)), 0], color: 'var(--wrong)' })
  if (!f) return <SimError message={`can't parse f(x) = ${fSrc}`} />
  if (!g) return <SimError message={`can't parse g(x) = ${gSrc}`} />
  if (!(b > a)) return <p className="err">Need a &lt; b (got a = {a}, b = {b}).</p>

  const xs = Array.from({ length: 101 }, (_, i) => a + ((b - a) * i) / 100)
  const ys = xs.flatMap((x) => (mode === 'arc' ? [f(x)] : [f(x), g(x)])).filter(Number.isFinite)
  const yMin = Math.min(0, ...ys)
  const yMax = Math.max(0, ...ys)
  const padX = (b - a) * 0.15
  const padY = 0.1 * (yMax - yMin + 1)
  const sx = slice.x
  const [fs, gs] = [f(sx), g(sx)]

  let readout: React.ReactNode
  let overlay: React.ReactNode = null
  if (mode === 'arc') {
    const pts = Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, f(a + ((b - a) * i) / n)] as P)
    overlay = pts.slice(1).map((p, i) => <Line.Segment key={i} point1={pts[i]} point2={p} color="var(--wrong)" />)
    readout = <>polygon length (n = {n}) = {fmt(polygonLength(f, a, b, n), 6)} · arc length ≈ {fmt(arcLength(f, a, b), 6)}</>
  } else {
    const region = [...xs.map((x) => [x, f(x)] as P), ...xs.map((x) => [x, g(x)] as P).reverse()]
    overlay = (
      <>
        {region.every(([, y]) => Number.isFinite(y)) && <Polygon points={region} color="var(--accent)" fillOpacity={0.2} weight={0} />}
        <Plot.OfX y={g} color="var(--correct)" />
      </>
    )
    if (mode === 'area') readout = <>area = ∫ₐᵇ |f − g| dx = {fmt(areaBetween(f, g, a, b), 6)}</>
    else if (mode === 'washer') {
      overlay = (
        <>
          {overlay}
          <Line.Segment point1={[sx, 0]} point2={[sx, fs]} color="var(--wrong)" weight={3} />
          <Line.Segment point1={[sx, 0]} point2={[sx, gs]} color="var(--connect)" weight={3} />
        </>
      )
      readout = (
        <>
          about the x-axis: at x = {fmt(sx, 3)}, R = {fmt(Math.abs(fs), 4)}, r = {fmt(Math.abs(gs), 4)}, slice area π|R² − r²| = {fmt(Math.PI * Math.abs(fs * fs - gs * gs), 4)} · volume = {fmt(washerVolume(f, g, a, b), 6)}
        </>
      )
    } else {
      overlay = (
        <>
          {overlay}
          <Line.Segment point1={[0, gs]} point2={[sx, gs]} color="var(--wrong)" weight={3} />
          <Line.Segment point1={[sx, gs]} point2={[sx, fs]} color="var(--connect)" weight={3} />
        </>
      )
      readout = (
        <>
          about the y-axis: at x = {fmt(sx, 3)}, radius = {fmt(Math.abs(sx), 4)}, height = {fmt(Math.abs(fs - gs), 4)} · volume = 2π∫ₐᵇ |x||f − g| dx = {fmt(shellVolume(f, g, a, b), 6)}
        </>
      )
    }
  }

  return (
    <SimFrame
      title={mode === 'arc' ? `Arc length of ${fSrc} on [${a}, ${b}]` : `Region between f(x) = ${fSrc} and g(x) = ${gSrc} on [${a}, ${b}]`}
      controls={mode === 'arc' ? <Slider label="n (segments)" value={n} min={1} max={64} step={1} onChange={setN} format={String} /> : undefined}
      readout={readout}
    >
      <Mafs pan={false} height={320} viewBox={{ x: [Math.min(a - padX, mode === 'shell' ? -padX : a), b + padX], y: [yMin - padY, yMax + padY] }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {overlay}
        <Plot.OfX y={f} color="var(--accent)" />
        {(mode === 'washer' || mode === 'shell') && slice.element}
      </Mafs>
    </SimFrame>
  )
}
