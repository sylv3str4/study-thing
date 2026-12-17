import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Point, useMovablePoint } from 'mafs'
import { compileFn } from './math'
import { deriv } from './criticalPoints.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Props = { fn?: string; x0?: number; mode?: 'secant' | 'trace' | 'error' }

export default function TangentLine({ fn = 'x^2', x0 = 1, mode = 'secant' }: Props) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [h, setH] = useState(1)
  // trace: drags x₀ itself; error: drags the x where L(x) is compared with f(x)
  const handle = useMovablePoint([mode === 'error' ? x0 + 1 : x0, 0], { constrain: 'horizontal', color: 'var(--connect)' })
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />
  const view = { x: [x0 - 3, x0 + 3] as [number, number], y: [f(x0) - 3, f(x0) + 3] as [number, number] }
  const xSlider = (label: string) => (
    <Slider label={label} value={handle.x} min={x0 - 3} max={x0 + 3} onChange={(v) => handle.setPoint([v, 0])} />
  )

  if (mode === 'trace') {
    const a = handle.x
    const ya = f(a)
    const slope = deriv(f, a)
    return (
      <SimFrame
        title={`Tracing f′ for f(x) = ${fn}`}
        controls={xSlider('x₀')}
        readout={<>at x₀ = {fmt(a)}: f(x₀) = {fmt(ya)}, slope f′(x₀) ≈ {fmt(slope)} (purple curve = f′)</>}
      >
        <Mafs pan={false} height={320} viewBox={view}>
          <Coordinates.Cartesian />
          <Plot.OfX y={f} />
          <Plot.OfX y={(x) => deriv(f, x)} color="var(--connect)" />
          {Number.isFinite(ya) && Number.isFinite(slope) && <Line.PointSlope point={[a, ya]} slope={slope} color="var(--correct)" />}
          {Number.isFinite(ya) && <Point x={a} y={ya} />}
          {Number.isFinite(slope) && <Point x={a} y={slope} color="var(--connect)" />}
          {handle.element}
        </Mafs>
      </SimFrame>
    )
  }

  if (mode === 'error') {
    const y0 = f(x0)
    const slope = deriv(f, x0)
    const x = handle.x
    const L = y0 + slope * (x - x0)
    const fx = f(x)
    return (
      <SimFrame
        title={`Linear approximation L(x) of f(x) = ${fn} at x₀ = ${x0}`}
        controls={xSlider('x')}
        readout={<>at x = {fmt(x)}: L(x) = {fmt(L)}, f(x) = {fmt(fx)}, error |f(x) − L(x)| = {fmt(Math.abs(fx - L))}</>}
      >
        <Mafs pan={false} height={320} viewBox={view}>
          <Coordinates.Cartesian />
          <Plot.OfX y={f} />
          {Number.isFinite(slope) && <Line.PointSlope point={[x0, y0]} slope={slope} color="var(--correct)" />}
          {Number.isFinite(fx) && Number.isFinite(L) && <Line.Segment point1={[x, L]} point2={[x, fx]} color="var(--wrong)" weight={3} />}
          <Point x={x0} y={y0} />
          {handle.element}
        </Mafs>
      </SimFrame>
    )
  }

  const y0 = f(x0)
  const y1 = f(x0 + h)
  const secant = (y1 - y0) / h
  const tangent = (f(x0 + 1e-6) - f(x0 - 1e-6)) / 2e-6
  return (
    <SimFrame
      title={`Secant → tangent for f(x) = ${fn} at x = ${x0}`}
      controls={<Slider label="h" value={h} min={0.01} max={2} onChange={setH} />}
      readout={<>secant slope = {fmt(secant)} · tangent slope f′({x0}) ≈ {fmt(tangent)}</>}
    >
      <Mafs pan={false} height={320} viewBox={{ x: [x0 - 3, x0 + 3], y: [y0 - 3, y0 + 3] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={f} />
        <Line.PointSlope point={[x0, y0]} slope={tangent} color="var(--correct)" />
        {Number.isFinite(y1) && <Line.ThroughPoints point1={[x0, y0]} point2={[x0 + h, y1]} color="var(--wrong)" style="dashed" />}
        <Point x={x0} y={y0} />
        {Number.isFinite(y1) && <Point x={x0 + h} y={y1} color="var(--wrong)" />}
      </Mafs>
    </SimFrame>
  )
}
