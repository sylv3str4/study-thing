import { useMemo, useState } from 'react'
import { Coordinates, Ellipse, Line, Mafs, Point, useMovablePoint } from 'mafs'
import { gaussianCloud, pca, projVariance } from './pcaCloud.math'
import type { V2 } from './math'
import Slider, { fmt, SimFrame, SimError } from '../Slider'

type Props = { points?: number[][]; outlier?: boolean }

export default function PCACloud({ points, outlier = false }: Props) {
  const base = useMemo(() => points ?? gaussianCloud(), [points])
  const out = useMovablePoint([6, -4], { color: 'var(--wrong)' })
  const [showOutlier, setShowOutlier] = useState(outlier)
  const [theta, setTheta] = useState(0)

  if (!Array.isArray(base) || base.some((p) => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite)))
    return <SimError message="points must be a list of [x, y] number pairs" />

  const pts: V2[] = [...(base as V2[]), ...(showOutlier ? [out.point] : [])]
  const P = pca(pts)
  const u: V2 = [Math.cos(theta), Math.sin(theta)]
  const proj = (p: V2): V2 => {
    const t = (p[0] - P!.mean[0]) * u[0] + (p[1] - P!.mean[1]) * u[1]
    return [P!.mean[0] + t * u[0], P!.mean[1] + t * u[1]]
  }

  return (
    <SimFrame
      title="PCA: find the direction of largest variance"
      controls={
        <>
          <Slider label="direction θ" value={theta} min={0} max={Math.PI} step={0.01} onChange={setTheta} format={(v) => `${Math.round((v * 180) / Math.PI)}°`} />
          <label>
            <input type="checkbox" checked={showOutlier} onChange={(e) => setShowOutlier(e.target.checked)} /> Add a draggable outlier
          </label>
        </>
      }
      readout={
        P ? (
          <>
            <div>Var(uᵀ(x − x̄)) = {fmt(projVariance(P.C, theta), 3)}</div>
            <div>λ₁ = {fmt(P.l1, 3)}, λ₂ = {fmt(P.l2, 3)}, explained λ₁/(λ₁+λ₂) = {fmt(P.ratio, 3)}</div>
          </>
        ) : (
          <div>Need at least 2 points for a covariance.</div>
        )
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-5, 6], y: [-5, 5] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {P && (
          <>
            {pts.map((p, i) => <Line.Segment key={`r${i}`} point1={p} point2={proj(p)} color="var(--ink-faint)" opacity={0.6} weight={1} />)}
            <Ellipse center={P.mean} radius={[2 * Math.sqrt(P.l1), 2 * Math.sqrt(P.l2)]} angle={Math.atan2(P.pc1[1], P.pc1[0])} color="var(--connect)" fillOpacity={0.05} />
            <Line.ThroughPoints point1={P.mean} point2={[P.mean[0] + u[0], P.mean[1] + u[1]]} color="var(--accent)" />
            <Point x={P.mean[0]} y={P.mean[1]} color="var(--correct)" />
          </>
        )}
        {(base as V2[]).map((p, i) => <Point key={i} x={p[0]} y={p[1]} color="var(--accent)" />)}
        {showOutlier && out.element}
      </Mafs>
    </SimFrame>
  )
}
