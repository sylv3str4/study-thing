import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentType } from 'react'

type Props = { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }

export default function Slider({ label, value, min, max, step = 0.01, onChange, format = (v) => String(+v.toFixed(3)) }: Props) {
  const id = useId()
  return (
    <div className="slider">
      <label htmlFor={id}>{label}</label>
      {/* --p drives the filled part of the track (styles.css) */}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--p': `${max > min ? ((value - min) / (max - min)) * 100 : 0}%` } as React.CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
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

/** Reset remounts the whole sim (a fresh key), so every sim returns to its props with no reset code of its own. */
const ResetContext = createContext<{ reset: () => void; resets: number } | null>(null)

export function resettable<P extends object>(Sim: ComponentType<P>): ComponentType<P> {
  function Resettable(props: P) {
    const [resets, setResets] = useState(0)
    return (
      <ResetContext.Provider value={{ reset: () => setResets((n) => n + 1), resets }}>
        <Sim key={resets} {...props} />
      </ResetContext.Provider>
    )
  }
  Resettable.displayName = `resettable(${Sim.displayName ?? Sim.name})`
  return Resettable
}

const HINTS: [string, string][] = [
  ['.mafs-movable-point', 'Try it: drag a point'],
  ['input[type=range]', 'Try it: move the slider'],
  ['.controls button, .controls input', 'Try it: use the controls'],
]

export function SimFrame({ title, children, controls, readout }: { title: string; children: React.ReactNode; controls?: React.ReactNode; readout?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const resetCtx = useContext(ResetContext)
  const [hint, setHint] = useState<string | null>(null)
  // Until the reader changes something, the header invites them to; after, it offers Reset instead.
  const [touched, setTouched] = useState(false)
  // The point pulse outlives the first touch by its 200ms fade-out (styles.css), so grabbing mid-pulse never cuts it.
  const [inviting, setInviting] = useState(true)
  useEffect(() => {
    if (!touched) return
    const t = setTimeout(() => setInviting(false), 250)
    return () => clearTimeout(t)
  }, [touched])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Native capture listeners: Mafs handles point drags on the point itself and the event may never bubble to React.
    const onPointer = (e: Event) => {
      if ((e.target as Element).closest('.mafs-movable-point, .controls button')) setTouched(true)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key.startsWith('Arrow') && (e.target as Element).closest('.mafs-movable-point')) setTouched(true)
    }
    el.addEventListener('touchstart', blockScrollOnPoints, { passive: false })
    el.addEventListener('pointerdown', onPointer, true)
    el.addEventListener('keydown', onKey, true)
    return () => {
      el.removeEventListener('touchstart', blockScrollOnPoints)
      el.removeEventListener('pointerdown', onPointer, true)
      el.removeEventListener('keydown', onKey, true)
    }
  }, [])
  // Mafs draws its plot only once it has measured its width, so watch for the points to appear.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const pick = () => setHint(HINTS.find(([sel]) => el.querySelector(sel))?.[1] ?? null)
    pick()
    const mo = new MutationObserver(pick)
    mo.observe(el, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])
  // After a reset the old Reset button is gone; keep keyboard focus in the sim rather than dropping it to <body>.
  useEffect(() => {
    if (resetCtx && resetCtx.resets > 0) ref.current?.focus({ preventScroll: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <figure
      className="sim"
      ref={ref}
      tabIndex={-1}
      data-touched={touched}
      data-inviting={inviting}
      onInput={() => setTouched(true)}
    >
      <div className="sim-head">
        <figcaption>{title}</figcaption>
        {resetCtx && touched ? (
          <button type="button" className="sim-reset" onClick={resetCtx.reset}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9" />
              <path d="M2.5 2.5v3h3" />
            </svg>
            Reset
          </button>
        ) : (
          hint && <span className="sim-hint">{hint}</span>
        )}
      </div>
      {children}
      {controls && <div className="controls">{controls}</div>}
      {readout && <div className="readout">{readout}</div>}
    </figure>
  )
}

export function SimError({ message }: { message: string }) {
  return <p role="alert" className="err">Simulation error: {message}</p>
}
