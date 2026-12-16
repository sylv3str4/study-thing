import { apply, svd2, type M2, type V2 } from './math'

/** ‖v‖ₚ for p ≥ 1; pass Infinity for the max norm. */
export const pnorm = (v: number[], p: number) =>
  p === Infinity ? Math.max(0, ...v.map(Math.abs)) : v.reduce((s, x) => s + Math.abs(x) ** p, 0) ** (1 / p)

/** Induced matrix norm in closed form: max abs column sum (p=1), σ₁ (p=2), max abs row sum (p=∞). */
export function opNorm(A: M2, p: number) {
  const [[a, b], [c, d]] = A
  if (p === 1) return Math.max(Math.abs(a) + Math.abs(c), Math.abs(b) + Math.abs(d))
  if (p === Infinity) return Math.max(Math.abs(a) + Math.abs(b), Math.abs(c) + Math.abs(d))
  return svd2(A).s[0]
}

/** Point on the unit p-sphere in direction angle t. */
export const ballPoint = (t: number, p: number): V2 => {
  const u: V2 = [Math.cos(t), Math.sin(t)]
  const n = pnorm(u, p)
  return [u[0] / n, u[1] / n]
}

/** Max of ‖Ax‖ₚ over n samples of the unit p-sphere (n divisible by 8 hits the p=1 and p=∞ corners exactly). */
export function maxStretch(A: M2, p: number, n = 720): { value: number; x: V2 } {
  let best = { value: -1, x: [1, 0] as V2 }
  for (let k = 0; k < n; k++) {
    const x = ballPoint((2 * Math.PI * k) / n, p)
    const value = pnorm(apply(A, x), p)
    if (value > best.value) best = { value, x }
  }
  return best
}
