export type Mode = 'discrete' | 'continuous'
export type Complex = { re: number; im: number }

const R = 0.3
export const PRESETS = {
  sink: [[0.5, 0.2], [0.1, 0.6]],
  saddle: [[1.2, 0], [0, 0.5]],
  spiral: [[0.8, -0.5], [0.5, 0.8]],
  center: [[Math.cos(R), -Math.sin(R)], [Math.sin(R), Math.cos(R)]],
  leslie: [[0, 4], [0.5, 0]],
  pagerank: [[0, 0, 1, 1 / 2], [1 / 3, 0, 0, 0], [1 / 3, 1 / 2, 0, 1 / 2], [1 / 3, 1 / 2, 0, 0]],
}
export type Preset = keyof typeof PRESETS

/** Both eigenvalues of a 2×2, complex ones as a conjugate pair (positive im first). */
export function eig2([[a, b], [c, d]]: number[][]): [Complex, Complex] {
  const half = (a + d) / 2, disc = half * half - (a * d - b * c)
  const r = Math.sqrt(Math.abs(disc))
  return disc >= 0 ? [{ re: half + r, im: 0 }, { re: half - r, im: 0 }] : [{ re: half, im: r }, { re: half, im: -r }]
}

/** Discrete: stable iff spectral radius < 1. Continuous: stable iff max Re λ < 0. `radius` is that quantity. */
export function classify(eigs: Complex[], mode: Mode) {
  const radius = mode === 'discrete' ? Math.max(...eigs.map((z) => Math.hypot(z.re, z.im))) : Math.max(...eigs.map((z) => z.re))
  return { radius, stable: mode === 'discrete' ? radius < 1 : radius < 0 }
}

const mv = (A: number[][], x: number[]) => A.map((r) => r.reduce((s, a, k) => s + a * x[k], 0))
const axpy = (x: number[], k: number, y: number[]) => x.map((v, i) => v + k * y[i])

/** One RK4 step of ẋ = Ax. */
export function rk4Step(A: number[][], x: number[], dt: number) {
  const k1 = mv(A, x), k2 = mv(A, axpy(x, dt / 2, k1)), k3 = mv(A, axpy(x, dt / 2, k2)), k4 = mv(A, axpy(x, dt, k3))
  return x.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
}

export const DT = 0.05

/** States x₀ … x_steps. `normalize` rescales each state to sum |xᵢ| = 1 (for Markov / PageRank). */
export function iterate(A: number[][], x0: number[], steps: number, mode: Mode, normalize = false) {
  const out = [x0]
  let x = x0
  for (let t = 0; t < steps; t++) {
    x = mode === 'discrete' ? mv(A, x) : rk4Step(A, x, DT)
    if (normalize) {
      const s = x.reduce((a, v) => a + Math.abs(v), 0)
      if (s > 0) x = x.map((v) => v / s)
    }
    out.push(x)
  }
  return out
}
