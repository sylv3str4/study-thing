import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Polygon, useMovablePoint } from 'mafs'
import { compileFn } from './math'
import { taylorCoefficients, taylorEval } from './taylorPoly.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

const SPAN = 4

/** R: radius of convergence, if known, shaded around the center. 'partial' overlays every T_k for k ≤ n. */
export default function TaylorPoly({ fn = 'cos(x)', a: a0 = 0, nMax = 10, mode = 'taylor', R }: { fn?: string; a?: number; nMax?: number; mode?: 'taylor' | 'partial'; R?: number }) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [n, setN] = useState(Math.min(2, nMax))
  const [a, setA] = useState(a0)
  const px = useMovablePoint([a0 + 1, 0], { constrain: ([x]) => [x, 0], color: 'var(--wrong)' })
  const coeffs = useMemo(() => taylorCoefficients(fn, a, nMax), [fn, a, nMax])
  if (!f || !coeffs) return <SimError message={`can't differentiate f(x) = ${fn}`} />
  const c = coeffs
  const T = (x: number) => taylorEval(c, a, x, n)
  const x = px.x
  const [fx, Tx] = [f(x), T(x)]
  const fa = f(a)
  const [yMin, yMax] = Number.isFinite(fa) ? [fa - 3, fa + 3] : [-3, 3]
  const [xl, xr] = [a0 - SPAN, a0 + SPAN]
  return (
    <SimFrame
      title={`Taylor polynomial of ${fn}`}
      controls={
        <>
          <Slider label="n (degree)" value={n} min={0} max={nMax} step={1} onChange={setN} format={String} />
          <Slider label="a (center)" value={a} min={a0 - 2} max={a0 + 2} step={0.1} onChange={setA} />
        </>
      }
      readout={
        !c.every(Number.isFinite) ? (
          <>f or a derivative is undefined at a = {fmt(a, 3)}; move the center.</>
        ) : (
          <>
            at x = {fmt(x, 3)}: f(x) = {fmt(fx, 6)} · T_{n}(x) = {fmt(Tx, 6)} · |error| = {fmt(Math.abs(fx - Tx), 6)}
            {R != null && <> · radius of convergence R = {fmt(R, 4)}</>}
          </>
        )
      }
    >
      <Mafs pan={false} height={320} viewBox={{ x: [xl, xr], y: [yMin, yMax] }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {R != null && Number.isFinite(R) && <Polygon points={[[a - R, yMin], [a + R, yMin], [a + R, yMax], [a - R, yMax]]} color="var(--correct)" fillOpacity={0.08} weight={0} />}
        <Plot.OfX y={f} color="var(--accent)" />
        {mode === 'partial' && Array.from({ length: n }, (_, k) => <Plot.OfX key={k} y={(t) => taylorEval(c, a, t, k)} color="var(--ink-faint)" weight={1} />)}
        {c.every(Number.isFinite) && <Plot.OfX y={T} color="var(--wrong)" />}
        {Number.isFinite(fx) && Number.isFinite(Tx) && <Line.Segment point1={[x, fx]} point2={[x, Tx]} color="var(--connect)" style="dashed" />}
        {px.element}
      </Mafs>
    </SimFrame>
  )
}
