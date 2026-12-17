import { useState } from 'react'
import { Coordinates, Line, Mafs, MovablePoint, Plot, Point, type vec } from 'mafs'
import Slider, { fmt, SimError, SimFrame } from '../Slider'
import { polyFit, polyval, rms } from './leastSquaresFit.math'

type Control = 'degree' | 'ridge' | 'split'
type Props = { points?: number[][]; degree?: number; controls?: Control[] }

const BLUE = '#2457c5'
const RED = '#a33b1b'
const DEFAULT: number[][] = [[-4, -2.5], [-3, -1], [-2, -1.2], [-1, 0.3], [0, 0.1], [1, 1.4], [2, 1.2], [3, 2.8]]
// Slider k ∈ [−4.5, 2]: λ = 0 below −4, else 10^k.
const lambdaOf = (k: number) => (k < -4 ? 0 : 10 ** k)

export default function LeastSquaresFit({ points = DEFAULT, degree = 1, controls = ['degree'] }: Props) {
  const ok = Array.isArray(points) && points.every((p) => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite))
  const [pts, setPts] = useState<vec.Vector2[]>(() => (ok ? points.map((p) => [p[0], p[1]] as vec.Vector2) : []))
  const [deg, setDeg] = useState(Math.max(0, Math.min(6, Math.round(degree))))
  const [k, setK] = useState(-4.5)
  if (!ok) return <SimError message="points must be a list of [x, y] number pairs" />

  const split = controls.includes('split')
  const lambda = controls.includes('ridge') ? lambdaOf(k) : 0
  const isTest = (i: number) => split && i % 2 === 1
  const train = pts.filter((_, i) => !isTest(i))
  const test = pts.filter((_, i) => isTest(i))
  const fit = polyFit(train, deg, lambda)
  const theta = 'theta' in fit ? fit.theta : null
  const trainRms = theta ? rms(train, theta) : NaN
  const testRms = theta ? rms(test, theta) : NaN
  const barMax = Math.max(trainRms, testRms, 1e-9)

  return (
    <SimFrame
      title="Least-squares polynomial fit: drag the points"
      controls={
        <>
          <button onClick={() => setPts(points.map((p) => [p[0], p[1]]))}>Reset</button>
          {controls.includes('degree') && <Slider label="degree" value={deg} min={0} max={6} step={1} onChange={setDeg} />}
          {controls.includes('ridge') && <Slider label="ridge λ" value={k} min={-4.5} max={2} step={0.1} onChange={setK} format={(v) => (v < -4 ? '0' : lambdaOf(v).toExponential(1))} />}
        </>
      }
      readout={
        theta ? (
          <>
            <div>θ = [{theta.map((t) => fmt(t, 3)).join(', ')}]</div>
            <div>
              {split ? 'train ' : ''}RMS = {fmt(trainRms, 3)}
              {split && <> · test RMS = {fmt(testRms, 3)}</>}
            </div>
            {split && (
              <svg width={220} height={44} role="img" aria-label="train and test RMS bars">
                <rect x={50} y={4} height={14} width={(160 * trainRms) / barMax} fill={BLUE} />
                <rect x={50} y={24} height={14} width={(160 * testRms) / barMax} fill={RED} />
                <text x={0} y={15} fontSize={11}>train</text>
                <text x={0} y={35} fontSize={11}>test</text>
              </svg>
            )}
          </>
        ) : (
          <div>{'error' in fit && fit.error}</div>
        )
      }
    >
      <Mafs pan={false} height={360} viewBox={{ x: [-5, 5], y: [-4, 4] }}>
        <Coordinates.Cartesian subdivisions={false} />
        {theta && <Plot.OfX y={(x) => polyval(theta, x)} color="#6b3fa0" />}
        {theta && pts.map((p, i) => <Line.Segment key={`r${i}`} point1={p} point2={[p[0], polyval(theta, p[0])]} color="#999" style="dashed" />)}
        {pts.map((p, i) => (
          <MovablePoint key={i} point={p} color={isTest(i) ? RED : BLUE} onMove={(q) => setPts((old) => old.map((o, j) => (j === i ? q : o)))} />
        ))}
        {/* hollow centre marks test points; pointer-events off so dragging still works */}
        {pts.map((p, i) => isTest(i) && <Point key={`h${i}`} x={p[0]} y={p[1]} color="white" svgCircleProps={{ r: 3, style: { pointerEvents: 'none' } }} />)}
      </Mafs>
    </SimFrame>
  )
}
