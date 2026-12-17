import { useMemo, useState } from 'react'
import { Coordinates, Mafs, Plot, Polygon } from 'mafs'
import { compileFn, riemannSum, simpson, type RiemannMode } from './math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

const MODES: RiemannMode[] = ['left', 'mid', 'right', 'trap', 'simpson']
const ERR_NS = [2, 4, 8, 16, 32]

export default function RiemannSum({ fn = 'x^2', a = 0, b = 1, exact }: { fn?: string; a?: number; b?: number; exact?: number }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [nRaw, setN] = useState(4)
  const [mode, setMode] = useState<RiemannMode>('left')
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />
  const snapped = mode === 'simpson' && nRaw % 2 === 1
  const n = snapped ? nRaw + 1 : nRaw
  const dx = (b - a) / n
  const sum = riemannSum(f, a, b, n, mode)
  const rule = mode === 'trap' || mode === 'simpson'
  const ref = exact ?? simpson(f, a, b, 2000)
  const ys = Array.from({ length: 50 }, (_, i) => f(a + ((b - a) * i) / 49)).filter(Number.isFinite)
  const yMin = Math.min(0, ...ys)
  const yMax = Math.max(0, ...ys)
  const pad = (b - a) * 0.15
  return (
    <SimFrame
      title={`Riemann sum of ${fn} on [${a}, ${b}]`}
      controls={
        <>
          <Slider label="n (rectangles)" value={nRaw} min={1} max={100} step={1} onChange={setN} format={String} />
          <div role="group" aria-label="Sample point" className="modes">
            {MODES.map((m) => (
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
          {snapped && <> (n snapped to even: {n})</>}
          {exact != null && <> · exact = {fmt(exact, 6)} · error = {fmt(sum - exact, 6)}</>}
          {rule && (
            <div>
              |error| vs n{exact == null && ' (against n = 2000 Simpson)'}:{' '}
              {ERR_NS.map((k) => `n=${k}: ${Math.abs(riemannSum(f, a, b, k, mode) - ref).toExponential(2)}`).join(' · ')}
            </div>
          )}
        </>
      }
    >
      <Mafs pan={false} height={320} viewBox={{ x: [a - pad, b + pad], y: [yMin - 0.1 * (yMax - yMin + 1), yMax + 0.1 * (yMax - yMin + 1)] }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {Array.from({ length: n }, (_, i) => {
          const x = a + i * dx
          if (mode === 'simpson') {
            if (i % 2) return null
            // the parabola through the 3 nodes of this panel pair, sampled as a polygon
            const [y0, y1, y2] = [f(x), f(x + dx), f(x + 2 * dx)]
            if (![y0, y1, y2].every(Number.isFinite)) return null
            const q = (t: number) => y0 * ((t - 1) * (t - 2)) / 2 - y1 * t * (t - 2) + (y2 * t * (t - 1)) / 2
            const top = Array.from({ length: 9 }, (_, j) => [x + (j / 4) * dx, q(j / 4)] as [number, number])
            return <Polygon key={i} points={[[x, 0], ...top, [x + 2 * dx, 0]]} color="var(--accent)" fillOpacity={0.25} weight={1} />
          }
          const [yl, yr] = mode === 'trap' ? [f(x), f(x + dx)] : Array(2).fill(f(x + { left: 0, mid: 0.5, right: 1 }[mode] * dx))
          return Number.isFinite(yl) && Number.isFinite(yr) ? <Polygon key={i} points={[[x, 0], [x + dx, 0], [x + dx, yr], [x, yl]]} color="var(--accent)" fillOpacity={0.25} weight={1} /> : null
        })}
        <Plot.OfX y={f} />
      </Mafs>
    </SimFrame>
  )
}
