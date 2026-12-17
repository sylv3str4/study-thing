import { useState } from 'react'
import { Circle, Coordinates, Line, Mafs, Text, useMovablePoint, Vector } from 'mafs'
import { type V2 } from './math'
import { gramSchmidt } from './gramSchmidt.math'
import Slider, { fmt, SimError, SimFrame } from '../Slider'
import Tex from '../../components/Tex'

type Props = { a1?: number[]; a2?: number[] }

const C1 = 'var(--accent)'
const C2 = 'var(--wrong)'
const C3 = 'var(--correct)'
const C4 = 'var(--connect)'
const isV2 = (v: unknown): v is V2 => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)
const vec = (v: V2) => `[${fmt(v[0], 3)}, ${fmt(v[1], 3)}]`
const f = (v: number) => fmt(v, 3)
const STEPS = ['a₁ and a₂', 'q₁ = a₁/‖a₁‖', 'projection (a₂ᵀq₁)q₁', 'q̃₂ = a₂ − projection', 'q₂ = q̃₂/‖q̃₂‖']

export default function GramSchmidt({ a1 = [3, 4], a2 = [1, 0] }: Props) {
  if (!isV2(a1) || !isV2(a2)) return <SimError message="a1 and a2 must be 2-vectors" />
  return <Inner a1={a1} a2={a2} />
}

function Inner({ a1: a10, a2: a20 }: { a1: V2; a2: V2 }) {
  const p1 = useMovablePoint(a10, { color: C1 })
  const p2 = useMovablePoint(a20, { color: C2 })
  const [step, setStep] = useState(4)
  const a1: V2 = [p1.x, p1.y]
  const a2: V2 = [p2.x, p2.y]
  const { q1, proj, q2tilde, q2, R, dependent } = gramSchmidt(a1, a2)

  const Q = !q1 ? null : q2 ? `\\begin{bmatrix}${f(q1[0])} & ${f(q2[0])} \\\\ ${f(q1[1])} & ${f(q2[1])}\\end{bmatrix}` : `\\begin{bmatrix}${f(q1[0])} \\\\ ${f(q1[1])}\\end{bmatrix}`
  const Rt = q2 ? `\\begin{bmatrix}${f(R[0][0])} & ${f(R[0][1])} \\\\ 0 & ${f(R[1][1])}\\end{bmatrix}` : `\\begin{bmatrix}${f(R[0][0])} & ${f(R[0][1])}\\end{bmatrix}`

  return (
    <SimFrame
      title="Gram–Schmidt: drag a₁ and a₂, step through"
      controls={<Slider label="step" value={step} min={0} max={4} step={1} onChange={setStep} format={(v) => `${v}: ${STEPS[v]}`} />}
      readout={
        !q1 ? (
          <>a₁ = 0: it can't be normalized, so Gram–Schmidt can't start</>
        ) : (
          <>
            <div>
              q₁ = {vec(q1)}
              {step >= 2 && <> · projection = {vec(proj)}</>}
              {step >= 3 && (dependent ? <> · q̃₂ = 0: a₂ is dependent, skipped</> : <> · q̃₂ = {vec(q2tilde)}</>)}
              {step >= 4 && q2 && <> · q₂ = {vec(q2)}</>}
            </div>
            <div>
              <Tex tex={`Q = ${Q}`} /> <Tex tex={`R = ${Rt}`} /> · r₁₁ = {f(R[0][0])}, r₁₂ = {f(R[0][1])}, r₂₂ = {f(R[1][1])}
            </div>
          </>
        )
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-5, 5], y: [-5, 5] }}>
        <Coordinates.Cartesian subdivisions={false} />
        <Circle center={[0, 0]} radius={1} color="var(--ink-faint)" fillOpacity={0} />
        <Vector tip={a1} color={C1} opacity={step >= 1 ? 0.4 : 1} />
        <Vector tip={a2} color={C2} opacity={step >= 3 ? 0.4 : 1} />
        <Text x={a1[0]} y={a1[1]} attach="ne" color={C1}>a₁</Text>
        <Text x={a2[0]} y={a2[1]} attach="se" color={C2}>a₂</Text>
        {q1 && step >= 1 && <Vector tip={q1} color={C3} weight={4} />}
        {q1 && step >= 1 && <Text x={q1[0]} y={q1[1]} attach="nw" color={C3}>q₁</Text>}
        {q1 && step >= 2 && (
          <>
            <Vector tip={proj} color={C4} />
            <Line.Segment point1={a2} point2={proj} color="var(--ink-faint)" style="dashed" />
          </>
        )}
        {q1 && step === 3 && !dependent && <Vector tip={q2tilde} color={C2} />}
        {q2 && step >= 4 && <Vector tip={q2} color={C3} weight={4} />}
        {q2 && step >= 4 && <Text x={q2[0]} y={q2[1]} attach="sw" color={C3}>q₂</Text>}
        {p1.element}
        {p2.element}
      </Mafs>
    </SimFrame>
  )
}
