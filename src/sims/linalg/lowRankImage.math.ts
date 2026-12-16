import { math } from '../../lib/checkAnswer'

export type SVD = { s: number[]; U: number[][]; V: number[][] } // U[i], V[i] are the i-th singular vectors

/** SVD via eigs of AᵀA: σ = √λ (descending, round-off clamped to 0), uᵢ = Avᵢ/σᵢ. */
export function svd(A: number[][]): SVD {
  const At = A[0].map((_, j) => A.map((r) => r[j]))
  const AtA = At.map((ri) => At.map((rj) => ri.reduce((s, v, k) => s + v * rj[k], 0)))
  const pairs = math
    .eigs(AtA)
    .eigenvectors.map(({ value, vector }) => ({ l: Math.max(Number(value), 0), v: (vector as unknown as number[]).map(Number) }))
    .sort((a, b) => b.l - a.l)
  const s = pairs.map((p) => Math.sqrt(p.l))
  const tiny = 1e-12 * Math.max(s[0] ?? 0, 1)
  const U = pairs.map(({ v }, i) => A.map((r) => (s[i] > tiny ? r.reduce((t, a, k) => t + a * v[k], 0) / s[i] : 0)))
  return { s, U, V: pairs.map((p) => p.v) }
}

/** Σᵢ<k σᵢ uᵢ vᵢᵀ. */
export function reconstruct({ s, U, V }: SVD, k: number): number[][] {
  const out = U[0].map(() => V[0].map(() => 0))
  for (let i = 0; i < Math.min(k, s.length); i++)
    for (let r = 0; r < out.length; r++) for (let c = 0; c < out[0].length; c++) out[r][c] += s[i] * U[i][r] * V[i][c]
  return out
}

/** ηₖ = Σᵢ≤ₖ σᵢ² / Σ σᵢ². */
export function energy(s: number[], k: number) {
  const sq = s.map((v) => v * v)
  const total = sq.reduce((a, b) => a + b, 0)
  return total > 0 ? sq.slice(0, k).reduce((a, b) => a + b, 0) / total : NaN
}

/** Grayscale size×size test image in [0, 1]: gradient + disc + bar + rectangle. */
export function testImage(n: number): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const y = i / n, x = j / n
      let v = 0.15 + 0.35 * x
      if ((x - 0.35) ** 2 + (y - 0.4) ** 2 < 0.04) v = 0.95
      if (x > 0.6 && x < 0.85 && y > 0.55 && y < 0.9) v = 0.6 - 0.4 * y
      if (Math.abs(x + y - 1.2) < 0.04) v = 0.05
      return v
    }),
  )
}
