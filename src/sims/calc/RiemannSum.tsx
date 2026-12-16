import { useMemo, useState } from 'react'
import { Coordinates, Mafs, Plot, Polygon } from 'mafs'
import { compileFn, riemannSum, type RiemannMode } from './math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

export default function RiemannSum({ fn = 'x^2', a = 0, b = 1, exact }: { fn?: string; a?: number; b?: number; exact?: number }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [n, setN] = useState(4)
  const [mode, setMode] = useState<RiemannMode>('left')
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />
  const dx = (b - a) / n
  const off = { left: 0, mid: 0.5, right: 1 }[mode]
  const sum = riemannSum(f, a, b, n, mode)
  const ys = Array.from({ length: 50 }, (_, i) => f(a + ((b - a) * i) / 49)).filter(Number.isFinite)
  const yMin = Math.min(0, ...ys)
  const yMax = Math.max(0, ...ys)
  const pad = (b - a) * 0.15
  return (
    <SimFrame
      title={`Riemann sum of ${fn} on [${a}, ${b}]`}
      controls={
        <>
          <Slider label="n (rectangles)" value={n} min={1} max={100} step={1} onChange={setN} format={String} />
          <div role="group" aria-label="Sample point" className="modes">
            {(['left', 'mid', 'right'] as const).map((m) => (
              <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
                {m}
              </button>
            ))}
          </div>
        </>
      }
      readout={
        <>
          sum = {fmt(sum, 6)}
          {exact != null && <> · exact = {fmt(exact, 6)} · error = {fmt(sum - exact, 6)}</>}
        </>
      }
    >
      <Mafs height={320} viewBox={{ x: [a - pad, b + pad], y: [yMin - 0.1 * (yMax - yMin + 1), yMax + 0.1 * (yMax - yMin + 1)] }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {Array.from({ length: n }, (_, i) => {
          const x = a + i * dx
          const y = f(x + off * dx)
          return Number.isFinite(y) ? <Polygon key={i} points={[[x, 0], [x + dx, 0], [x + dx, y], [x, y]]} color="#2457c5" fillOpacity={0.25} weight={1} /> : null
        })}
        <Plot.OfX y={f} />
      </Mafs>
    </SimFrame>
  )
}
