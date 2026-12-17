import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Polyline, useMovablePoint } from 'mafs'
import { compileFn, compileWith } from './math'
import { clipFn, clipToView, euler } from './slopeField.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

const SPAN = 4 // view is the initial point ± SPAN
const GRID = 15

export default function SlopeField({ F: src = 'y', x0 = 0, y0 = 1, exact }: { F?: string; x0?: number; y0?: number; exact?: string }) {
  const F = useMemo(() => compileWith(src, ['x', 'y']), [src])
  const ex = useMemo(() => (exact ? compileFn(exact) : undefined), [exact])
  const [h, setH] = useState(0.1)
  const p = useMovablePoint([x0, y0], { color: 'var(--wrong)' })
  if (!F) return <SimError message={`can't parse y′ = ${src} (use x and y)`} />
  if (ex === null) return <SimError message={`can't parse exact solution ${exact}`} />
  const slope = (x: number, y: number) => F({ x, y })
  const [xl, xr, yl, yr] = [x0 - SPAN, x0 + SPAN, y0 - SPAN, y0 + SPAN]
  const cell = (2 * SPAN) / GRID
  const segs = []
  for (let i = 0; i < GRID; i++)
    for (let j = 0; j < GRID; j++) {
      const [x, y] = [xl + (i + 0.5) * cell, yl + (j + 0.5) * cell]
      const s = slope(x, y)
      if (!Number.isFinite(s)) continue
      const d = (0.35 * cell) / Math.hypot(1, s)
      segs.push(<Line.Segment key={`${i},${j}`} point1={[x - d, y - s * d]} point2={[x + d, y + s * d]} color="var(--ink-faint)" weight={1.5} />)
    }
  const k = Math.round(1 / h)
  const path = euler(slope, p.x, p.y, h, Math.max(k, Math.ceil((xr - p.x) / h)))
  const at1 = path[k]
  return (
    <SimFrame
      title={`Slope field of y′ = ${src}: drag the initial point`}
      controls={<Slider label="h (step size)" value={h} min={0.05} max={1} step={0.05} onChange={setH} />}
      readout={
        <>
          start ({fmt(p.x, 3)}, {fmt(p.y, 3)}) ·{' '}
          {at1 ? (
            <>
              Euler ({k} steps of h = {fmt(h, 3)}): y({fmt(at1[0], 3)}) ≈ {fmt(at1[1], 6)}
              {ex && <> · exact = {fmt(ex(at1[0]), 6)} · error = {fmt(at1[1] - ex(at1[0]), 6)}</>}
            </>
          ) : (
            <>Euler stopped: the slope is undefined at ({fmt(path[path.length - 1][0], 3)}, {fmt(path[path.length - 1][1], 3)})</>
          )}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [xl, xr], y: [yl, yr] }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {segs}
        {ex && <Plot.OfX y={clipFn(ex, yl, yr)} color="var(--correct)" />}
        {path.length > 1 && <Polyline points={clipToView(path, yl, yr)} color="var(--accent)" />}
        {p.element}
      </Mafs>
    </SimFrame>
  )
}
