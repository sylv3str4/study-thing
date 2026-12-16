/** 2×2 helpers in closed form. Matrices are row-major: [[a, b], [c, d]]. */
export type V2 = [number, number]
export type M2 = [[number, number], [number, number]]

const TINY = 1e-12

export const apply = (m: M2, v: V2): V2 => [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]]
export const det = (m: M2) => m[0][0] * m[1][1] - m[0][1] * m[1][0]
export const mul = (a: M2, b: M2): M2 => [
  [a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
  [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]],
]
export const transpose = (m: M2): M2 => [[m[0][0], m[1][0]], [m[0][1], m[1][1]]]
export const norm = (v: V2) => Math.hypot(v[0], v[1])

/** Unit length, first nonzero entry positive (the course's convention for a unique answer). */
export function canonical(v: V2): V2 {
  const n = norm(v)
  const s = Math.abs(v[0]) > TINY ? Math.sign(v[0]) : Math.sign(v[1])
  return [(s * v[0]) / n, (s * v[1]) / n]
}

/** Real eigenpairs, eigenvalues descending. Empty for complex eigenvalues; one pair for a defective matrix. */
export function realEigen(m: M2): { value: number; vector: V2 }[] {
  const [[a, b], [c, d]] = m
  const half = (a + d) / 2
  const disc = half * half - det(m)
  if (disc < -TINY) return []
  const r = Math.sqrt(Math.max(disc, 0))
  const values = r > 1e-9 ? [half + r, half - r] : [half]
  const out: { value: number; vector: V2 }[] = []
  for (const l of values) {
    const rows: V2[] = [[a - l, b], [c, d - l]]
    const row = norm(rows[0]) >= norm(rows[1]) ? rows[0] : rows[1]
    if (norm(row) < 1e-9) {
      // A = λI: every vector is an eigenvector.
      out.push({ value: l, vector: [1, 0] }, { value: l, vector: [0, 1] })
    } else out.push({ value: l, vector: canonical([-row[1], row[0]]) })
  }
  return out
}

/** A = U·diag(s)·Vᵀ with U, V orthogonal (columns are the singular vectors) and s[0] ≥ s[1] ≥ 0. */
export function svd2(A: M2): { U: M2; s: V2; V: M2 } {
  const eig = realEigen(mul(transpose(A), A)) // symmetric PSD: always two orthonormal pairs
  const v1 = eig[0].vector
  const v2 = eig[1]?.vector ?? ([-v1[1], v1[0]] as V2)
  const s: V2 = [Math.sqrt(Math.max(eig[0].value, 0)), Math.sqrt(Math.max(eig[1]?.value ?? eig[0].value, 0))]
  const unit = (v: V2, k: number): V2 => [v[0] / k, v[1] / k]
  const u1: V2 = s[0] > 1e-9 ? unit(apply(A, v1), s[0]) : [1, 0]
  const u2: V2 = s[1] > 1e-9 ? unit(apply(A, v2), s[1]) : [-u1[1], u1[0]]
  return { U: [[u1[0], u2[0]], [u1[1], u2[1]]], s, V: [[v1[0], v2[0]], [v1[1], v2[1]]] }
}
