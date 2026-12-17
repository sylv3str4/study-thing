import { useState } from 'react'
import { Coordinates, Line, Mafs, MovablePoint, Plot, type vec } from 'mafs'
import Slider, { fmt, SimError, SimFrame } from '../Slider'
import { confusion, errorRate, fitClassifier, roc } from './lsClassifier.math'

type Props = { points?: number[][] }

const BLUE = '#2457c5'
const RED = '#a33b1b'
const DEFAULT: number[][] = [
  [1.5, 2, 1], [2.5, 1.5, 1], [2, 3, 1], [3, 2.5, 1], [0.5, 1, 1],
  [-1.5, -1, -1], [-2.5, -2, -1], [-2, 0, -1], [-1, -2.5, -1], [1, 0, -1],
]
const ALPHAS = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1)

export default function LSClassifier({ points = DEFAULT }: Props) {
  const ok = Array.isArray(points) && points.every((p) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite))
  const [pts, setPts] = useState<vec.Vector2[]>(() => (ok ? points.map((p) => [p[0], p[1]] as vec.Vector2) : []))
  const [alpha, setAlpha] = useState(0)
  if (!ok) return <SimError message="points must be a list of [x, y, label] with label ±1" />

  const labels = points.map((p) => (p[2] > 0 ? 1 : -1))
  const fit = fitClassifier(pts.map(([x, y]) => [1, x, y]), labels)
  const theta = 'theta' in fit ? fit.theta : null
  const scores = theta ? pts.map(([x, y]) => theta[0] + theta[1] * x + theta[2] * y) : []
  const c = confusion(scores, labels, alpha)
  const curve = roc(scores, labels, ALPHAS)
  const [fpr, tpr] = roc(scores, labels, [alpha])[0]
  const hasBoth = Number.isFinite(fpr) && Number.isFinite(tpr)
  const S = 120
  const toSvg = ([f, t]: number[]) => `${8 + f * S},${8 + (1 - t) * S}`

  return (
    <SimFrame
      title="Least-squares classifier: drag the points"
      controls={
        <>
          <button onClick={() => setPts(points.map((p) => [p[0], p[1]]))}>Reset</button>
          <Slider label="threshold α" value={alpha} min={-1} max={1} step={0.01} onChange={setAlpha} />
        </>
      }
      readout={
        theta ? (
          <>
            <div>θ = [{theta.map((t) => fmt(t, 3)).join(', ')}] (on 1, x, y)</div>
            <div>TP = {c.TP}, FN = {c.FN}, FP = {c.FP}, TN = {c.TN} · error rate = {fmt(errorRate(c), 3)}</div>
          </>
        ) : (
          <div>{'error' in fit && fit.error}</div>
        )
      }
    >
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Mafs pan={false} height={360} viewBox={{ x: [-4, 4], y: [-4, 4] }}>
            <Coordinates.Cartesian subdivisions={false} />
            {theta && Math.abs(theta[2]) > 1e-9 && <Plot.OfX y={(x) => (alpha - theta[0] - theta[1] * x) / theta[2]} color="#6b3fa0" />}
            {theta && Math.abs(theta[2]) <= 1e-9 && Math.abs(theta[1]) > 1e-9 && (
              <Line.ThroughPoints point1={[(alpha - theta[0]) / theta[1], 0]} point2={[(alpha - theta[0]) / theta[1], 1]} color="#6b3fa0" />
            )}
            {pts.map((p, i) => (
              <MovablePoint key={i} point={p} color={labels[i] > 0 ? BLUE : RED} onMove={(q) => setPts((old) => old.map((o, j) => (j === i ? q : o)))} />
            ))}
          </Mafs>
        </div>
        <svg width={S + 16} height={S + 32} role="img" aria-label="ROC curve">
          <rect x={8} y={8} width={S} height={S} fill="none" stroke="#999" />
          {hasBoth ? (
            <>
              <polyline points={curve.map(toSvg).join(' ')} fill="none" stroke={BLUE} strokeWidth={2} />
              <circle cx={8 + fpr * S} cy={8 + (1 - tpr) * S} r={4} fill={RED} />
            </>
          ) : (
            <text x={14} y={70} fontSize={10}>needs both classes</text>
          )}
          <text x={8} y={S + 24} fontSize={10}>ROC: TPR vs FPR</text>
        </svg>
      </div>
    </SimFrame>
  )
}
