type Fn = (x: number) => number

export const deriv = (f: Fn, x: number, h = 1e-5 * Math.max(1, Math.abs(x))) => (f(x + h) - f(x - h)) / (2 * h)
export const deriv2 = (f: Fn, x: number, h = 1e-4 * Math.max(1, Math.abs(x))) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h)

/** Sign changes of g on an N-step grid over [lo, hi], refined by bisection. `up` means g goes from − to +.
 *  Values with |g| ≤ tol count as zero, so round-off noise in numeric derivatives isn't read as a sign change. */
export function signChanges(g: Fn, lo: number, hi: number, N = 2000, tol = 0): { x: number; up: boolean }[] {
  const out: { x: number; up: boolean }[] = []
  let px = NaN
  let ps = 0 // sign at px, the last grid point where g was finite and nonzero
  for (let i = 0; i <= N; i++) {
    const x = lo + ((hi - lo) * i) / N
    const y = g(x)
    if (!Number.isFinite(y)) {
      ps = 0 // don't bracket across a gap in the domain
      continue
    }
    const s = Math.abs(y) <= tol ? 0 : Math.sign(y)
    if (s === 0) continue
    if (ps !== 0 && s !== ps) {
      let a = px
      let b = x
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2
        const sm = Math.sign(g(m))
        if (sm === ps) a = m
        else if (sm === s) b = m
        else { a = b = m; break }
      }
      out.push({ x: (a + b) / 2, up: s > 0 })
    }
    px = x
    ps = s
  }
  return out
}

export const roots = (g: Fn, lo: number, hi: number, N?: number, tol?: number) => signChanges(g, lo, hi, N, tol).map((r) => r.x)

/** Noise floors for the numeric f′ and f″ above (round-off is ~1e-11 and ~1e-8 for moderate f). */
export const D1_TOL = 1e-8
export const D2_TOL = 1e-5

export type Pt = { x: number; y: number }

export function criticalPoints(f: Fn, lo: number, hi: number) {
  const crit = signChanges((x) => deriv(f, x), lo, hi, 2000, D1_TOL)
  const at = (x: number): Pt => ({ x, y: f(x) })
  return {
    minima: crit.filter((c) => c.up).map((c) => at(c.x)),
    maxima: crit.filter((c) => !c.up).map((c) => at(c.x)),
    inflections: roots((x) => deriv2(f, x), lo, hi, 2000, D2_TOL).map(at),
  }
}

/** Splits [lo, hi] at the roots of g, with the sign of g on each piece (0 where undefined). */
export function signIntervals(g: Fn, lo: number, hi: number, tol = 0) {
  const cuts = [lo, ...roots(g, lo, hi, 2000, tol), hi]
  return cuts.slice(1).map((to, i) => {
    const from = cuts[i]
    const y = g((from + to) / 2)
    return { from, to, sign: Number.isFinite(y) && Math.abs(y) > tol ? Math.sign(y) : 0 }
  })
}

/** A y-window for plotting f on [lo, hi]: the 5–95% range of sampled values, widened to include `keep`, then padded. */
export function yRange(f: Fn, lo: number, hi: number, keep: number[] = []): [number, number] {
  const ys = Array.from({ length: 101 }, (_, i) => f(lo + ((hi - lo) * i) / 100)).filter(Number.isFinite).sort((p, q) => p - q)
  const q = (p: number) => ys[Math.floor(p * (ys.length - 1))]
  const all = [...(ys.length ? [q(0.05), q(0.95)] : [-1, 1]), ...keep.filter(Number.isFinite)]
  const y0 = Math.min(...all)
  const y1 = Math.max(...all)
  const pad = 0.15 * (y1 - y0) + 0.5
  return [y0 - pad, y1 + pad]
}
