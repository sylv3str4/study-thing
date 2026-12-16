import { math } from '../../lib/checkAnswer'
import { compileWith } from './math'

const N = 64 // points on the circle; aliasing error ~ (r/R)^N, negligible

/**
 * Taylor coefficients cₖ = f⁽ᵏ⁾(a)/k!, k = 0..n, by Cauchy's formula on a circle of radius r around a:
 * cₖ ≈ (1/N) Σⱼ f(a + r·ωʲ)·(r·ωʲ)⁻ᵏ. Repeated symbolic derivatives blow up (atan to order 15 never finishes).
 * A singularity inside the circle makes the result depend on r, so r shrinks until two radii agree.
 * Null if the expression doesn't parse or isn't a function of x. All NaN when f is undefined at a.
 */
export function taylorCoefficients(src: string, a: number, n: number): number[] | null {
  if (!compileWith(src, ['x'])) return null
  const f = math.compile(src)
  const nan = () => Array.from({ length: n + 1 }, () => NaN)
  const at = (r: number): number[] => {
    const sums = Array.from({ length: n + 1 }, () => 0)
    for (let j = 0; j < N; j++) {
      const t = (2 * Math.PI * j) / N
      let v: unknown
      try {
        v = f.evaluate({ x: math.complex(a + r * Math.cos(t), r * Math.sin(t)) })
      } catch {
        return nan()
      }
      const re = typeof v === 'number' ? v : (v as { re?: number })?.re
      const im = typeof v === 'number' ? 0 : (v as { im?: number })?.im
      if (typeof re !== 'number' || typeof im !== 'number' || !Number.isFinite(re) || !Number.isFinite(im)) return nan()
      // Re[f · e^{-ikt}] / r^k
      for (let k = 0; k <= n; k++) sums[k] += (re * Math.cos(k * t) + im * Math.sin(k * t)) / Math.pow(r, k)
    }
    return sums.map((s) => s / N)
  }
  let fa = NaN
  try {
    const v = f.evaluate({ x: a })
    if (typeof v === 'number') fa = v
  } catch {
    // stays NaN
  }
  if (!Number.isFinite(fa)) return nan()
  const check = Math.min(n, 3)
  const agree = (p: number[], q: number[]) =>
    p.slice(0, check + 1).every((v, k) => Number.isFinite(v) && Math.abs(v - q[k]) <= 1e-7 * Math.max(1, Math.abs(v)))
  // With a singularity inside the circle, c₀ stops matching f(a) and c₁ stops matching the slope.
  const h = 1e-5
  let slope = NaN
  try {
    slope = (Number(f.evaluate({ x: a + h })) - Number(f.evaluate({ x: a - h }))) / (2 * h)
  } catch {
    // stays NaN: skip the slope check
  }
  const close = (u: number, v: number, tol: number) => Math.abs(u - v) <= tol * Math.max(1, Math.abs(v))
  for (let r = 0.5; r > 1e-3; r /= 2) {
    const c = at(r)
    if (!close(c[0], fa, 1e-8) || (n >= 1 && Number.isFinite(slope) && !close(c[1], slope, 1e-4))) continue
    if (agree(c, at(r * 0.7))) return c
  }
  return nan()
}

/** Tₙ(x) = Σ_{k≤n} cₖ(x−a)ᵏ; n defaults to all coefficients. */
export function taylorEval(c: number[], a: number, x: number, n = c.length - 1): number {
  let s = 0
  for (let k = n; k >= 0; k--) s = s * (x - a) + c[k]
  return s
}
