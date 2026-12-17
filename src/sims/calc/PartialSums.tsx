import { useMemo, useState } from 'react'
import { Coordinates, Line, Mafs, Polygon, Polyline } from 'mafs'
import { compileWith } from './math'
import { partialSums } from './partialSums.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'

const N_MAX = 100

export default function PartialSums({ term = '1/(n*(n+1))', compare, limit }: { term?: string; compare?: string; limit?: number }) {
  const a = useMemo(() => compileWith(term, ['n']), [term])
  const c = useMemo(() => (compare ? compileWith(compare, ['n']) : undefined), [compare])
  const [N, setN] = useState(10)
  if (!a) return <SimError message={`can't parse aₙ = ${term} (use n)`} />
  if (c === null) return <SimError message={`can't parse comparison term ${compare}`} />
  const s = partialSums((n) => a({ n }), N)
  const t = c ? partialSums((n) => c({ n }), N) : null
  const sN = s.sums[N - 1]
  const vals = [...s.terms, ...s.sums, ...(t ? t.sums : []), limit ?? 0, 0].filter(Number.isFinite)
  const yMin = Math.min(...vals)
  const yMax = Math.max(...vals)
  const padY = 0.1 * (yMax - yMin || 1)
  const line = (sums: number[]) => sums.map((v, i) => [i + 1, v] as [number, number]).filter(([, v]) => Number.isFinite(v))
  return (
    <SimFrame
      title={`Partial sums of Σ ${term}`}
      controls={<Slider label="N (terms)" value={N} min={1} max={N_MAX} step={1} onChange={setN} format={String} />}
      readout={
        <>
          a_{N} = {fmt(s.terms[N - 1], 6)} · s_{N} = {fmt(sN, 6)}
          {limit != null && <> · limit = {fmt(limit, 6)} · |s_N − limit| = {fmt(Math.abs(sN - limit), 6)}</>}
          {t && <> · comparison s_{N} = {fmt(t.sums[N - 1], 6)}</>}
        </>
      }
    >
      <Mafs pan={false} height={320} viewBox={{ x: [0, N + 1], y: [yMin - padY, yMax + padY] }} preserveAspectRatio={false}>
        <Coordinates.Cartesian />
        {s.terms.map((v, i) =>
          Number.isFinite(v) ? <Polygon key={i} points={[[i + 0.7, 0], [i + 1.3, 0], [i + 1.3, v], [i + 0.7, v]]} color="var(--accent)" fillOpacity={0.3} weight={0} /> : null,
        )}
        {limit != null && <Line.ThroughPoints point1={[0, limit]} point2={[1, limit]} color="var(--ink-faint)" style="dashed" />}
        {t && <Polyline points={line(t.sums)} color="var(--connect)" />}
        <Polyline points={line(s.sums)} color="var(--wrong)" />
      </Mafs>
    </SimFrame>
  )
}
