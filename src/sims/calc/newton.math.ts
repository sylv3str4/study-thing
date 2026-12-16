import { deriv } from './criticalPoints.math'

export type NewtonStatus = 'running' | 'converged' | 'diverged' | 'flat'

/** Up to `steps` Newton steps from x1. Stops early on convergence, f′=0 ('flat') or divergence. Never throws. */
export function newton(f: (x: number) => number, x1: number, steps: number): { xs: number[]; status: NewtonStatus } {
  const xs = [x1]
  for (let i = 0; i < steps; i++) {
    const x = xs[i]
    const y = f(x)
    const d = deriv(f, x)
    if (!Number.isFinite(y) || !Number.isFinite(d)) return { xs, status: 'diverged' }
    if (Math.abs(y) < 1e-14) return { xs, status: 'converged' }
    if (Math.abs(d) < 1e-12) return { xs, status: 'flat' }
    const next = x - y / d
    if (!Number.isFinite(next) || Math.abs(next) > 1e6) return { xs, status: 'diverged' }
    xs.push(next)
    if (Math.abs(next - x) < 1e-12 * Math.max(1, Math.abs(x))) return { xs, status: 'converged' }
    // three steps in a row each 1.5× bigger than the last, and already large: it's running away
    const s = xs.slice(-4).map((v, j, a) => (j ? Math.abs(v - a[j - 1]) : 0))
    if (s.length === 4 && s[3] > 1 && s[3] > 1.5 * s[2] && s[2] > 1.5 * s[1]) return { xs, status: 'diverged' }
  }
  return { xs, status: 'running' }
}
