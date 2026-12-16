import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Point } from 'mafs'
import { compileFn } from './math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

export default function TangentLine({ fn = 'x^2', x0 = 1 }: { fn?: string; x0?: number }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [h, setH] = useState(1)
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />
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
      <Mafs height={320} viewBox={{ x: [x0 - 3, x0 + 3], y: [y0 - 3, y0 + 3] }}>
        <Coordinates.Cartesian />
        <Plot.OfX y={f} />
        <Line.PointSlope point={[x0, y0]} slope={tangent} color="#1b7f3b" />
        {Number.isFinite(y1) && <Line.ThroughPoints point1={[x0, y0]} point2={[x0 + h, y1]} color="#a33b1b" style="dashed" />}
        <Point x={x0} y={y0} />
        {Number.isFinite(y1) && <Point x={x0 + h} y={y1} color="#a33b1b" />}
      </Mafs>
    </SimFrame>
  )
}
