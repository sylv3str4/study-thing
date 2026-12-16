import { det, type M2, type V2 } from './math'

export type Solution = { kind: 'unique'; x: V2 } | { kind: 'none' } | { kind: 'infinite' }

/** Classify Ax = y by the ranks of A and [A | y], using its 2×2 minors. */
export function classify(A: M2, y: V2): Solution {
  const scale = Math.max(...A.flat().map(Math.abs), ...y.map(Math.abs), 1e-12)
  const tol = 1e-9 * scale * scale
  const D = det(A)
  if (Math.abs(D) > tol) return { kind: 'unique', x: [(A[1][1] * y[0] - A[0][1] * y[1]) / D, (A[0][0] * y[1] - A[1][0] * y[0]) / D] }
  if (A.flat().every((v) => Math.abs(v) <= 1e-9 * scale)) return y.every((v) => Math.abs(v) <= 1e-9 * scale) ? { kind: 'infinite' } : { kind: 'none' }
  const m1 = A[0][0] * y[1] - A[1][0] * y[0]
  const m2 = A[0][1] * y[1] - A[1][1] * y[0]
  return Math.abs(m1) <= tol && Math.abs(m2) <= tol ? { kind: 'infinite' } : { kind: 'none' }
}
