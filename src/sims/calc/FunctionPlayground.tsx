import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Plot, useMovablePoint } from 'mafs'
import { compileFn } from './math'
import { crossings, symmetry, transform } from './functionPlayground.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

type Props = { fn?: string; mode?: 'plain' | 'transform' | 'inverse' }

const VIEW = { x: [-5, 5] as [number, number], y: [-5, 5] as [number, number] }

export default function FunctionPlayground({ fn = 'x^2', mode = 'plain' }: Props) {
  const f = useMemo(() => compileFn(fn), [fn])
  const [[a, b, c, d], setABCD] = useState<number[]>([1, 1, 0, 0])
  const probe = useMovablePoint([0, 1], { constrain: 'vertical', color: 'var(--wrong)' })
  if (!f) return <SimError message={`can't parse f(x) = ${fn}`} />

  if (mode === 'transform') {
    const g = transform(f, a, b, c, d)
    const set = (i: number) => (v: number) => setABCD((p) => p.map((q, j) => (j === i ? v : q)))
    return (
      <SimFrame
        title={`Transforming f(x) = ${fn}`}
        controls={['a', 'b', 'c', 'd'].map((l, i) => (
          <Slider key={l} label={l} value={[a, b, c, d][i]} min={i < 2 ? -3 : -4} max={i < 2 ? 3 : 4} step={0.1} onChange={set(i)} />
        ))}
        readout={<>g(x) = a·f(b(x − c)) + d = {fmt(a)}·f({fmt(b)}(x − {fmt(c)})) + {fmt(d)}</>}
      >
        <Mafs pan={false} height={320} viewBox={VIEW}>
          <Coordinates.Cartesian />
          <Plot.OfX y={f} color="var(--ink-faint)" style="dashed" />
          <Plot.OfX y={g} color="var(--accent)" />
        </Mafs>
      </SimFrame>
    )
  }

  if (mode === 'inverse') {
    const y = probe.y
    const n = crossings(f, y, VIEW.x[0], VIEW.x[1])
    return (
      <SimFrame
        title={`Inverse of f(x) = ${fn}: reflect across y = x`}
        controls={<Slider label="probe y" value={y} min={-5} max={5} step={0.1} onChange={(v) => probe.setPoint([0, v])} />}
        readout={
          <>
            y = {fmt(y)} crosses f {n} {n === 1 ? 'time' : 'times'} on [−5, 5].{' '}
            {n > 1 ? 'Not one-to-one, so f has no inverse here.' : 'Passes the horizontal line test at this height.'}
          </>
        }
      >
        <Mafs pan={false} height={320} viewBox={VIEW}>
          <Coordinates.Cartesian />
          <Line.ThroughPoints point1={[0, 0]} point2={[1, 1]} color="var(--ink-faint)" style="dashed" />
          <Plot.OfX y={f} color="var(--accent)" />
          <Plot.Parametric xy={(t) => [f(t), t]} domain={VIEW.x} color="var(--connect)" style="dashed" />
          <Line.ThroughPoints point1={[0, y]} point2={[1, y]} color="var(--wrong)" />
          {probe.element}
        </Mafs>
      </SimFrame>
    )
  }

  const sym = symmetry(f)
  return (
    <SimFrame
      title={`f(x) = ${fn}`}
      readout={
        <>
          f is {sym}
          {sym === 'even' ? ': f(−x) = f(x), mirror image across the y-axis.' : sym === 'odd' ? ': f(−x) = −f(x), symmetric about the origin.' : ': neither f(−x) = f(x) nor f(−x) = −f(x).'}
          {' '}(green dashed: f(−x), purple dashed: −f(−x))
        </>
      }
    >
      <Mafs pan={false} height={320} viewBox={VIEW}>
        <Coordinates.Cartesian />
        <Plot.OfX y={(x) => f(-x)} color="var(--correct)" style="dashed" />
        <Plot.OfX y={(x) => -f(-x)} color="var(--connect)" style="dashed" />
        <Plot.OfX y={f} color="var(--accent)" />
      </Mafs>
    </SimFrame>
  )
}
