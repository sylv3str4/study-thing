import { useMemo, useState } from 'react'
import { Coordinates, Mafs, Plot, Point, Polygon } from 'mafs'
import { compileFn, findDelta } from './math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

export default function LimitZoom({ fn = 'sin(x)/x', a = 0, L = 1 }: { fn?: string; a?: number; L?: number }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [eps, setEps] = useState(0.5)
  const [zoom, setZoom] = useState(1)
  const delta = useMemo(() => (f ? findDelta(f, a, L, eps) : null), [f, a, L, eps])
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />
  const w = 3 / zoom
  const band = (x0: number, x1: number, y0: number, y1: number, color: string) => (
    <Polygon points={[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]} color={color} fillOpacity={0.15} strokeOpacity={0} />
  )
  return (
    <SimFrame
      title={`ε–δ: lim x→${a} of ${fn} = ${L}`}
      controls={
        <>
          <Slider label="ε" value={eps} min={0.001} max={1} step={0.001} onChange={setEps} />
          <Slider label="zoom" value={zoom} min={1} max={100} step={1} onChange={setZoom} format={(v) => `${v}×`} />
        </>
      }
      readout={delta == null ? <>No δ works for this ε, so L = {L} is not the limit.</> : <>For ε = {fmt(eps)}, δ ≈ {fmt(delta)} works.</>}
    >
      <Mafs pan={false} key={zoom} height={320} viewBox={{ x: [a - w, a + w], y: [L - w, L + w] }}>
        <Coordinates.Cartesian />
        {band(a - 10 * w, a + 10 * w, L - eps, L + eps, 'var(--correct)')}
        {delta != null && band(a - delta, a + delta, L - 10 * w, L + 10 * w, 'var(--accent)')}
        <Plot.OfX y={f} />
        <Point x={a} y={L} color="var(--wrong)" svgCircleProps={{ fill: 'var(--paper)' }} />
      </Mafs>
    </SimFrame>
  )
}
