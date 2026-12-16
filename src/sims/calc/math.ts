import { compileExpr, evalAt } from '../../lib/checkAnswer'

/** Compiles a function of x; returns null if it doesn't parse. Non-real results come back as NaN. */
export function compileFn(src: string): ((x: number) => number) | null {
  try {
    const f = compileExpr(src)
    return (x) => {
      try {
        return evalAt(f, x)
      } catch {
        return NaN
      }
    }
  } catch {
    return null
  }
}

export type RiemannMode = 'left' | 'right' | 'mid'
const OFFSET: Record<RiemannMode, number> = { left: 0, mid: 0.5, right: 1 }

export function riemannSum(f: (x: number) => number, a: number, b: number, n: number, mode: RiemannMode): number {
  const dx = (b - a) / n
  let sum = 0
  for (let i = 0; i < n; i++) sum += f(a + (i + OFFSET[mode]) * dx)
  return sum * dx
}

/**
 * Largest δ ≤ maxDelta such that |f(x) − L| < ε for 0 < |x − a| < δ, checked on a geometric grid of
 * 2000 distances per side (≈0.6% resolution). Undefined points are skipped. Null if even the smallest fails.
 */
export function findDelta(f: (x: number) => number, a: number, L: number, eps: number, maxDelta = 2): number | null {
  const N = 2000
  const tMin = 1e-5
  const ratio = Math.pow(maxDelta / tMin, 1 / N)
  let ok: number | null = null
  for (let i = 0, t = tMin; i <= N; i++, t *= ratio) {
    for (const x of [a - t, a + t]) {
      const y = f(x)
      if (Number.isFinite(y) && Math.abs(y - L) >= eps) return ok
    }
    ok = Math.min(t, maxDelta)
  }
  return ok
}
