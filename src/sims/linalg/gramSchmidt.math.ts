import { norm, type M2, type V2 } from './math'

/** Gram–Schmidt on two vectors: every intermediate stage, plus R with A = QR. */
export function gramSchmidt(a1: V2, a2: V2) {
  const r11 = norm(a1)
  const q1: V2 | null = r11 > 1e-9 ? [a1[0] / r11, a1[1] / r11] : null
  const r12 = q1 ? a2[0] * q1[0] + a2[1] * q1[1] : 0
  const proj: V2 = q1 ? [r12 * q1[0], r12 * q1[1]] : [0, 0]
  const q2tilde: V2 = [a2[0] - proj[0], a2[1] - proj[1]]
  const r22 = norm(q2tilde)
  // Relative tolerance: dragged points are never exactly parallel.
  const dependent = !!q1 && r22 <= 1e-6 * Math.max(norm(a2), 1e-9)
  const q2: V2 | null = q1 && !dependent ? [q2tilde[0] / r22, q2tilde[1] / r22] : null
  const R: M2 = [[r11, r12], [0, dependent ? 0 : r22]]
  return { q1, proj, q2tilde, q2, R, dependent }
}
