import { compileExpr, evalAt, math } from '../../lib/checkAnswer'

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

export type RiemannMode = 'left' | 'right' | 'mid' | 'trap' | 'simpson'
const OFFSET = { left: 0, mid: 0.5, right: 1 }

export function riemannSum(f: (x: number) => number, a: number, b: number, n: number, mode: RiemannMode): number {
  if (mode === 'trap') return trapezoid(f, a, b, n)
  if (mode === 'simpson') return simpson(f, a, b, n)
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

export function trapezoid(f: (x: number) => number, a: number, b: number, n: number): number {
  const dx = (b - a) / n
  let sum = (f(a) + f(b)) / 2
  for (let i = 1; i < n; i++) sum += f(a + i * dx)
  return sum * dx
}

/** Simpson's rule; an odd n is rounded up to the next even number. */
export function simpson(f: (x: number) => number, a: number, b: number, n: number): number {
  n = Math.ceil(n / 2) * 2
  const dx = (b - a) / n
  let sum = f(a) + f(b)
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * dx)
  return (sum * dx) / 3
}

/** Compiles an expression in the given variables (e.g. x,y or n); null if it doesn't parse or uses other symbols. */
export function compileWith(src: string, vars: string[]): ((scope: Record<string, number>) => number) | null {
  try {
    const node = math.parse(src)
    const bad = node
      .filter((n) => n.type === 'SymbolNode')
      .map((n) => (n as unknown as { name: string }).name)
      .filter((name) => !vars.includes(name) && !(name in math))
    if (!src.trim() || bad.length) return null
    const c = node.compile()
    return (scope) => {
      try {
        const v = c.evaluate({ ...scope })
        return typeof v === 'number' ? v : NaN
      } catch {
        return NaN
      }
    }
  } catch {
    return null
  }
}
