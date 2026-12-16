import { apply, det, realEigen, type M2, type V2 } from './math'

/** ∇(½xᵀHx) = ½(H+Hᵀ)x, so a nonsymmetric H acts through its symmetric part. */
export const sym = (H: M2): M2 => [[H[0][0], (H[0][1] + H[1][0]) / 2], [(H[0][1] + H[1][0]) / 2, H[1][1]]]

export const fValue = (H: M2, c: V2, x: V2) => {
  const Hx = apply(H, x)
  return 0.5 * (x[0] * Hx[0] + x[1] * Hx[1]) + c[0] * x[0] + c[1] * x[1]
}

export const grad = (H: M2, c: V2, x: V2): V2 => {
  const g = apply(sym(H), x)
  return [g[0] + c[0], g[1] + c[1]]
}

/** −H⁻¹c, or null if H is singular. */
export function minimizer(H: M2, c: V2): V2 | null {
  const S = sym(H)
  const D = det(S)
  if (Math.abs(D) < 1e-12) return null
  return [-(S[1][1] * c[0] - S[0][1] * c[1]) / D, -(-S[1][0] * c[0] + S[0][0] * c[1]) / D]
}

/** Parametric ellipse f(x) = f_min + k around the minimizer; null unless H is positive definite. */
export function levelCurve(H: M2, c: V2, k: number): ((t: number) => V2) | null {
  const xs = minimizer(H, c)
  const eig = realEigen(sym(H))
  if (!xs || eig.length < 2 || eig[1].value <= 1e-12) return null
  const [e1, e2] = eig
  const r1 = Math.sqrt((2 * k) / e1.value)
  const r2 = Math.sqrt((2 * k) / e2.value)
  return (t) => [
    xs[0] + r1 * Math.cos(t) * e1.vector[0] + r2 * Math.sin(t) * e2.vector[0],
    xs[1] + r1 * Math.cos(t) * e1.vector[1] + r2 * Math.sin(t) * e2.vector[1],
  ]
}

const TOL = 1e-3
const CAP = 10000

const step = (H: M2, c: V2, x: V2, alpha: number): V2 => {
  const g = grad(H, c, x)
  return [x[0] - alpha * g[0], x[1] - alpha * g[1]]
}

/** The first `shown` GD iterates, plus the step count to ‖∇f‖ < 1e-3 (null if not reached within CAP steps). */
export function descent(H: M2, c: V2, x0: V2, alpha: number, shown = 30) {
  const path: V2[] = [x0]
  for (let k = 0; k < shown && path[k].every((v) => Math.abs(v) < 1e6); k++) path.push(step(H, c, path[k], alpha))
  let x = x0
  let steps: number | null = null
  for (let k = 0; k <= CAP; k++) {
    const n = Math.hypot(...grad(H, c, x))
    if (n < TOL) { steps = k; break }
    if (!(n < 1e12)) break
    x = step(H, c, x, alpha)
  }
  return { path, converges: steps !== null, steps }
}
