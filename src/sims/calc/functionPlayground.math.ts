import { roots } from './criticalPoints.math'

type Fn = (x: number) => number

/** How many times the horizontal line y = c crosses f on [lo, hi] (tangential touches don't count). */
export const crossings = (f: Fn, c: number, lo: number, hi: number) => roots((x) => f(x) - c, lo, hi).length

export function symmetry(f: Fn): 'even' | 'odd' | 'neither' {
  const xs = [0.3, 0.7, 1.1, 1.9, 2.6]
  const pairs = xs.map((x) => [f(x), f(-x)])
  if (!pairs.flat().every(Number.isFinite)) return 'neither'
  const near = (u: number, v: number) => Math.abs(u - v) < 1e-9 * (1 + Math.abs(u))
  if (pairs.every(([p, m]) => near(p, m))) return 'even'
  if (pairs.every(([p, m]) => near(-p, m))) return 'odd'
  return 'neither'
}

export const transform = (f: Fn, a: number, b: number, c: number, d: number): Fn => (x) => a * f(b * (x - c)) + d
