import { Coordinates, Line, Mafs, Point, Polygon, Text, useMovablePoint, Vector } from 'mafs'
import { norm, type V2 } from './math'
import { coords, independent } from './spanBasis.math'
import { fmt, SimError, SimFrame } from '../Slider'

type Props = { v1?: number[]; v2?: number[]; mode?: 'span' | 'coords' }

const C1 = 'var(--accent)'
const C2 = 'var(--wrong)'
const isV2 = (v: unknown): v is V2 => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)
const add = (a: V2, b: V2, s = 1, t = 1): V2 => [s * a[0] + t * b[0], s * a[1] + t * b[1]]
const INTS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]

export default function SpanBasis({ v1 = [2, 1], v2 = [1, 2], mode = 'span' }: Props) {
  if (!isV2(v1) || !isV2(v2)) return <SimError message="v1 and v2 must each be a list of 2 numbers" />
  return <Inner a0={v1} b0={v2} mode={mode} />
}

function Inner({ a0, b0, mode }: { a0: V2; b0: V2; mode: 'span' | 'coords' }) {
  const pa = useMovablePoint(a0, { color: C1 })
  const pb = useMovablePoint(b0, { color: C2 })
  const pp = useMovablePoint([3, 3], { color: 'var(--connect)' })
  const a: V2 = [pa.x, pa.y]
  const b: V2 = [pb.x, pb.y]
  const p: V2 = [pp.x, pp.y]
  const ind = independent(a, b)
  const dir = norm(a) >= norm(b) ? a : b // nonzero direction of the line span, if any
  const c = coords(a, b, p)
  const spanText = ind ? 'span = ℝ² (the whole plane)' : norm(dir) < 1e-9 ? 'span = {0} (both vectors are zero)' : 'span = a line through 0'

  return (
    <SimFrame
      title={mode === 'span' ? 'Span: drag v₁ and v₂' : 'Coordinates in the basis v₁, v₂: drag p'}
      readout={
        <>
          <div>v₁ = [{fmt(a[0], 2)}, {fmt(a[1], 2)}], v₂ = [{fmt(b[0], 2)}, {fmt(b[1], 2)}]: <strong>{ind ? 'independent' : 'dependent'}</strong></div>
          {mode === 'span' && <div>{spanText}</div>}
          {mode === 'coords' && (
            <div>p = [{fmt(p[0], 2)}, {fmt(p[1], 2)}]: {c ? `coordinates [c₁, c₂] = [${fmt(c[0], 3)}, ${fmt(c[1], 3)}]` : 'not a basis (v₁, v₂ are dependent)'}</div>
          )}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-5, 5], y: [-5, 5] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {mode === 'span' && ind && <Polygon points={[[-50, -50], [50, -50], [50, 50], [-50, 50]]} color="var(--correct)" fillOpacity={0.12} weight={0} />}
        {mode === 'span' && !ind && norm(dir) >= 1e-9 && <Line.ThroughPoints point1={[0, 0]} point2={dir} color="var(--correct)" weight={4} />}
        {mode === 'coords' && ind && (
          <>
            {INTS.map((k) => <Line.ThroughPoints key={`a${k}`} point1={add(a, b, k, 0)} point2={add(a, b, k, 1)} color="var(--ink-faint)" opacity={0.5} weight={1} />)}
            {INTS.map((k) => <Line.ThroughPoints key={`b${k}`} point1={add(a, b, 0, k)} point2={add(a, b, 1, k)} color="var(--ink-faint)" opacity={0.5} weight={1} />)}
          </>
        )}
        {mode === 'coords' && c && (
          <>
            <Vector tip={add(a, b, c[0], 0)} color={C1} opacity={0.5} />
            <Vector tail={add(a, b, c[0], 0)} tip={p} color={C2} opacity={0.5} />
          </>
        )}
        <Point x={0} y={0} color="var(--ink-faint)" />
        <Vector tip={a} color={C1} />
        <Vector tip={b} color={C2} />
        <Text x={a[0]} y={a[1]} attach="se" color={C1}>v₁</Text>
        <Text x={b[0]} y={b[1]} attach="nw" color={C2}>v₂</Text>
        {pa.element}
        {pb.element}
        {mode === 'coords' && pp.element}
      </Mafs>
    </SimFrame>
  )
}
