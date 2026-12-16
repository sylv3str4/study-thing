import { norm, type V2 } from './math'

const cross = (u: V2, v: V2) => u[0] * v[1] - u[1] * v[0]

/** Treated as dependent when |det| ≤ 0.05·‖v1‖‖v2‖ (nearly parallel, or a zero vector). */
export const independent = (v1: V2, v2: V2) => Math.abs(cross(v1, v2)) > 0.05 * norm(v1) * norm(v2)

/** [c1, c2] with c1·v1 + c2·v2 = p, by Cramer's rule; null if v1, v2 are not a basis. */
export function coords(v1: V2, v2: V2, p: V2): V2 | null {
  if (!independent(v1, v2)) return null
  const D = cross(v1, v2)
  return [cross(p, v2) / D, cross(v1, p) / D]
}
