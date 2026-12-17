import { useEffect, useId, useRef } from 'react'

type Props = { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }

export default function Slider({ label, value, min, max, step = 0.01, onChange, format = (v) => String(+v.toFixed(3)) }: Props) {
  const id = useId()
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output htmlFor={id}>{format(value)}</output>
    </div>
  )
}

export const fmt = (v: number, d = 4) => (Number.isFinite(v) ? String(+v.toFixed(d)) : 'undefined')

/** Plots let a swipe scroll the page (touch-action: manipulation in styles.css), but a touch that starts on a
 * draggable point must drag it instead. Chromium ignores touch-action on shapes inside an SVG, so cancel the
 * scroll in script; Mafs drags with pointer events, which still fire. Non-passive only within this figure. */
function blockScrollOnPoints(e: TouchEvent) {
  if ((e.target as Element | null)?.closest?.('.mafs-movable-point')) e.preventDefault()
}

export function SimFrame({ title, children, controls, readout }: { title: string; children: React.ReactNode; controls?: React.ReactNode; readout?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    el?.addEventListener('touchstart', blockScrollOnPoints, { passive: false })
    return () => el?.removeEventListener('touchstart', blockScrollOnPoints)
  }, [])
  return (
    <figure className="sim" ref={ref}>
      <figcaption>{title}</figcaption>
      {children}
      {controls && <div className="controls">{controls}</div>}
      {readout && <div className="readout">{readout}</div>}
    </figure>
  )
}

export function SimError({ message }: { message: string }) {
  return <p role="alert" className="err">Simulation error: {message}</p>
}
