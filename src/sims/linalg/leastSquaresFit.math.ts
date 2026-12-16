import { math } from '../../lib/checkAnswer'

export type Fit = { theta: number[] } | { error: string }

/** Solves (AᵀA + λD)θ = Aᵀy, where D is diagonal with 1 for penalized coefficients. Callers must rule out singular systems. */
export function ridgeSolve(A: number[][], y: number[], lambda: number, penalize: boolean[] = A[0].map(() => true)): number[] {
  const At = math.transpose(A)
  const G = math.multiply(At, A) as number[][]
  const M = G.map((row, i) => row.map((v, j) => (i === j && penalize[i] ? v + lambda : v)))
  return (math.lusolve(M, math.multiply(At, y) as number[]) as number[][]).map((r) => r[0])
}

export const polyval = (theta: number[], x: number) => theta.reduceRight((acc, c) => acc * x + c, 0)

/** Polynomial least squares, θ = [c0, c1, …]. The ridge penalty skips the intercept c0. */
export function polyFit(points: number[][], degree: number, lambda = 0): Fit {
  if (degree >= points.length) return { error: 'underdetermined: need more points than the degree' }
  // Without ridge, AᵀA is singular exactly when there are fewer distinct x values than coefficients.
  if (lambda === 0 && new Set(points.map((p) => p[0])).size <= degree) return { error: 'singular: too few distinct x values for this degree' }
  const A = points.map(([x]) => Array.from({ length: degree + 1 }, (_, k) => x ** k))
  return { theta: ridgeSolve(A, points.map((p) => p[1]), lambda, A[0].map((_, k) => k > 0)) }
}

export const rms = (points: number[][], theta: number[]) =>
  points.length ? Math.sqrt(points.reduce((s, [x, y]) => s + (polyval(theta, x) - y) ** 2, 0) / points.length) : NaN
