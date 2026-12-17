import { useState } from 'react'
import { Coordinates, Line, Mafs, Plot, Polygon, Text, useMovablePoint, Vector } from 'mafs'
import { apply, det, mul, realEigen, svd2, transpose, type M2, type V2 } from './math'
import Slider, { fmt, SimFrame } from '../Slider'
import Tex from '../../components/Tex'

type Show = 'eigen' | 'svd' | 'fundamental' | 'columns'
type Props = { matrix?: number[][]; show?: Show[] }

const C1 = '#2457c5'
const C2 = '#a33b1b'
const texM = (m: M2) => `\\begin{bmatrix}${fmt(m[0][0], 2)} & ${fmt(m[0][1], 2)} \\\\ ${fmt(m[1][0], 2)} & ${fmt(m[1][1], 2)}\\end{bmatrix}`
const STAGES = ['I', 'V^\\top', '\\Sigma V^\\top', 'U\\Sigma V^\\top = A']

export default function MatrixTransform({ matrix = [[1, 1], [0, 1]], show = [] }: Props) {
  const a1 = useMovablePoint([matrix[0][0], matrix[1][0]], { color: C1 })
  const a2 = useMovablePoint([matrix[0][1], matrix[1][1]], { color: C2 })
  const x = useMovablePoint([1, 1], { color: '#6b3fa0' })
  const [stage, setStage] = useState(3)
  const A: M2 = [[a1.x, a2.x], [a1.y, a2.y]]
  const D = det(A)
  const { U, s, V } = svd2(A)
  const eig = realEigen(A)
  const singular = s[1] < 0.05 * Math.max(s[0], 1)

  // In SVD mode, the drawn map is the partial product for the chosen stage.
  const Sig: M2 = [[s[0], 0], [0, s[1]]]
  const stageM: M2[] = [[[1, 0], [0, 1]], transpose(V), mul(Sig, transpose(V)), A]
  const M = show.includes('svd') ? stageM[stage] : A
  const grid = [-4, -3, -2, -1, 1, 2, 3, 4]
  const seg = (p: V2, q: V2, key: string) => <Line.Segment key={key} point1={apply(M, p)} point2={apply(M, q)} color="#999" opacity={0.35} weight={1} />
  const reset = () => {
    a1.setPoint([matrix[0][0], matrix[1][0]])
    a2.setPoint([matrix[0][1], matrix[1][1]])
  }
  const ax: V2 = [x.x, x.y]

  return (
    <SimFrame
      title="Matrix as a linear map: drag the column tips"
      controls={
        <>
          <button onClick={reset}>Reset</button>
          {show.includes('svd') && (
            <Slider label="SVD step" value={stage} min={0} max={3} step={1} onChange={setStage} format={(v) => ['start', 'rotate Vᵀ', 'stretch Σ', 'rotate U'][v]} />
          )}
        </>
      }
      readout={
        <>
          <Tex tex={`A = ${texM(A)}`} /> · det A = {fmt(D, 3)} {D < 0 ? '(orientation flipped)' : ''}
          {show.includes('svd') && (
            <> · σ₁ = {fmt(s[0], 3)}, σ₂ = {fmt(s[1], 3)} · showing <Tex tex={STAGES[stage]} /></>
          )}
          {show.includes('eigen') && (
            <div>{eig.length ? eig.map((e, i) => <span key={i}>λ{i + 1} = {fmt(e.value, 3)} along [{fmt(e.vector[0], 3)}, {fmt(e.vector[1], 3)}]{'  '}</span>) : 'complex eigenvalues: no real eigen-directions'}</div>
          )}
          {show.includes('fundamental') && <div>rank ≈ {singular ? (s[0] < 0.05 ? 0 : 1) : 2}{singular && ' (nearly singular: range and null space drawn)'}</div>}
          {show.includes('columns') && <div>x = [{fmt(ax[0], 2)}, {fmt(ax[1], 2)}], Ax = x₁a₁ + x₂a₂ = [{fmt(apply(A, ax)[0], 2)}, {fmt(apply(A, ax)[1], 2)}]</div>}
        </>
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {grid.map((k) => seg([k, -6], [k, 6], `v${k}`))}
        {grid.map((k) => seg([-6, k], [6, k], `h${k}`))}
        <Polygon points={[[0, 0], apply(M, [1, 0]), apply(M, [1, 1]), apply(M, [0, 1])]} color={det(M) < 0 ? C2 : C1} fillOpacity={0.2} weight={1} />
        <Plot.Parametric xy={(t) => apply(M, [Math.cos(t), Math.sin(t)])} domain={[0, 2 * Math.PI]} color="#555" />
        {show.includes('eigen') &&
          eig.map((e, i) => <Line.ThroughPoints key={i} point1={[0, 0]} point2={e.vector} color="#1b7f3b" style="dashed" />)}
        {show.includes('fundamental') && singular && (
          <>
            {s[0] >= 0.05 && <Line.ThroughPoints point1={[0, 0]} point2={[U[0][0], U[1][0]]} color={C1} style="dashed" />}
            <Line.ThroughPoints point1={[0, 0]} point2={[V[0][1], V[1][1]]} color={C2} style="dashed" />
            <Text x={3 * V[0][1]} y={3 * V[1][1]} attach="e" color={C2}>N(A)</Text>
            {s[0] >= 0.05 && <Text x={3 * U[0][0]} y={3 * U[1][0]} attach="e" color={C1}>R(A)</Text>}
          </>
        )}
        {show.includes('columns') && (
          <>
            <Vector tip={[ax[0] * a1.x, ax[0] * a1.y]} color={C1} opacity={0.6} />
            <Vector tail={[ax[0] * a1.x, ax[0] * a1.y]} tip={apply(A, ax)} color={C2} opacity={0.6} />
            <Vector tip={apply(A, ax)} color="#6b3fa0" />
            {x.element}
          </>
        )}
        <Vector tip={[a1.x, a1.y]} color={C1} />
        <Vector tip={[a2.x, a2.y]} color={C2} />
        <Text x={a1.x} y={a1.y} attach="se" color={C1}>a₁</Text>
        <Text x={a2.x} y={a2.y} attach="ne" color={C2}>a₂</Text>
        {a1.element}
        {a2.element}
      </Mafs>
    </SimFrame>
  )
}
