import { realEigen, type M2, type V2 } from './math'

/** Small seeded PRNG in [0, 1). */
export function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** n points from a correlated Gaussian (Box–Muller), deterministic for a given seed. */
export function gaussianCloud(n = 40, seed = 42): V2[] {
  const r = mulberry32(seed)
  return Array.from({ length: n }, () => {
    const rad = Math.sqrt(-2 * Math.log(1 - r())), th = 2 * Math.PI * r()
    const z1 = rad * Math.cos(th), z2 = rad * Math.sin(th)
    return [0.5 + 1.6 * z1, -0.3 + 0.9 * z1 + 0.5 * z2]
  })
}

export const mean = (pts: number[][]): V2 => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]

/** Covariance, dividing by m. */
export function covariance(pts: number[][]): M2 {
  const [mx, my] = mean(pts)
  let xx = 0, xy = 0, yy = 0
  for (const [x, y] of pts) {
    xx += (x - mx) ** 2
    xy += (x - mx) * (y - my)
    yy += (y - my) ** 2
  }
  const m = pts.length
  return [[xx / m, xy / m], [xy / m, yy / m]]
}

/** Variance of the projections uᵀ(xᵢ − x̄) for u = (cos θ, sin θ). */
export function projVariance(C: M2, theta: number) {
  const c = Math.cos(theta), s = Math.sin(theta)
  return c * c * C[0][0] + 2 * c * s * C[0][1] + s * s * C[1][1]
}

/** Null for fewer than 2 points. */
export function pca(pts: number[][]) {
  if (pts.length < 2) return null
  const C = covariance(pts)
  const eig = realEigen(C)
  const l1 = eig[0].value, l2 = eig.length > 1 ? eig[1].value : l1
  // λ₁ = λ₂ (isotropic) gives realEigen's [1,0],[0,1]; PC1 is then arbitrary.
  return { mean: mean(pts), C, l1, l2: Math.max(l2, 0), pc1: eig[0].vector, pc2: eig[1]?.vector ?? ([-eig[0].vector[1], eig[0].vector[0]] as V2), ratio: l1 + l2 > 0 ? l1 / (l1 + Math.max(l2, 0)) : NaN }
}
