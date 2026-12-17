import { useEffect, useMemo, useRef, useState } from 'react'
import { energy, reconstruct, svd, testImage } from './lowRankImage.math'
import Slider, { fmt, SimFrame } from '../Slider'

type Props = { size?: number }

function draw(canvas: HTMLCanvasElement | null, img: number[][]) {
  const ctx = canvas?.getContext('2d') // null in jsdom
  if (!ctx) return
  const n = img.length
  const data = ctx.createImageData(n, n)
  img.forEach((row, i) =>
    row.forEach((v, j) => {
      const g = Math.round(255 * Math.min(1, Math.max(0, v)))
      data.data.set([g, g, g, 255], 4 * (i * n + j))
    }),
  )
  ctx.putImageData(data, 0, 0)
}

const canvasStyle = { width: 200, height: 200, imageRendering: 'pixelated' as const, border: '1px solid var(--line-strong)' }

export default function LowRankImage({ size = 64 }: Props) {
  const n = Math.floor(size)
  const ok = Number.isFinite(n) && n >= 1 && n <= 256
  const [img, setImg] = useState(() => (ok ? testImage(n) : []))
  const [k, setK] = useState(Math.min(5, Math.max(n, 1)))
  const [err, setErr] = useState('')
  const S = useMemo(() => (img.length ? svd(img) : null), [img])
  const rec = useMemo(() => (S ? reconstruct(S, k) : []), [S, k])
  const orig = useRef<HTMLCanvasElement>(null)
  const low = useRef<HTMLCanvasElement>(null)
  useEffect(() => draw(orig.current, img), [img])
  useEffect(() => draw(low.current, rec), [rec])

  if (!ok) return <SimFrame title="Low-rank image approximation" readout={<div>size must be a whole number from 1 to 256 (got {String(size)}).</div>}>{null}</SimFrame>

  const load = (file: File | undefined) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const im = new Image()
    im.onload = () => {
      URL.revokeObjectURL(url)
      const ctx = Object.assign(document.createElement('canvas'), { width: n, height: n }).getContext('2d')
      if (!ctx) return setErr('This browser cannot read images.')
      ctx.drawImage(im, 0, 0, n, n)
      const d = ctx.getImageData(0, 0, n, n).data
      setErr('')
      setImg(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => { const p = 4 * (i * n + j); return (0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]) / 255 })))
    }
    im.onerror = () => { URL.revokeObjectURL(url); setErr('Could not read that file as an image.') }
    im.src = url
  }

  const eta = energy(S!.s, k)
  const etas = S!.s.map((_, i) => energy(S!.s, i + 1))
  const W = 240, H = 80
  const xy = (i: number, e: number) => `${(i / Math.max(n - 1, 1)) * W},${H - (Number.isFinite(e) ? e : 0) * H}`

  return (
    <SimFrame
      title="Low-rank image approximation with the SVD"
      controls={
        <>
          <Slider label="rank k" value={k} min={1} max={n} step={1} onChange={setK} />
          <label>
            Load your own image <input type="file" accept="image/*" onChange={(e) => load(e.target.files?.[0])} />
          </label>
          {err && <span role="alert">{err}</span>}
        </>
      }
      readout={
        <>
          <div>{Number.isFinite(eta) ? `η${k} = ${fmt(eta, 4)}` : 'The image is all black: every σ is 0.'}</div>
          <div>storage k(2n+1) = {k * (2 * n + 1)} vs n² = {n * n} ({((100 * k * (2 * n + 1)) / (n * n)).toFixed(1)}%)</div>
        </>
      }
    >
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div><canvas ref={orig} width={n} height={n} style={canvasStyle} aria-label="original image" /><div>original</div></div>
        <div><canvas ref={low} width={n} height={n} style={canvasStyle} aria-label={`rank ${k} reconstruction`} /><div>rank {k}</div></div>
        <svg width={W} height={H + 20} viewBox={`0 -10 ${W} ${H + 20}`} role="img" aria-label="energy η_k against k">
          <polyline points={etas.map((e, i) => xy(i, e)).join(' ')} fill="none" style={{ stroke: 'var(--accent)' }} />
          <circle cx={xy(k - 1, eta).split(',')[0]} cy={xy(k - 1, eta).split(',')[1]} r={4} style={{ fill: 'var(--wrong)' }} />
          <text x={4} y={H + 8} fontSize={10} style={{ fill: 'var(--ink-faint)' }}>ηₖ vs k</text>
        </svg>
      </div>
    </SimFrame>
  )
}
