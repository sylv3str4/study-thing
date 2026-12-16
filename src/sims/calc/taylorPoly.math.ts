import { math } from '../../lib/checkAnswer'
import { compileWith } from './math'

type Fn = (x: number) => number

/** f, f′, …, f⁽ⁿ⁾ via symbolic differentiation; null if the expression doesn't parse or isn't a function of x. */
export function taylorDerivs(src: string, n: number): Fn[] | null {
  if (!compileWith(src, ['x'])) return null
  try {
    let node = math.parse(src)
    const out: Fn[] = []
    for (let k = 0; k <= n; k++) {
      const f = compileWith(node.toString(), ['x'])!
      out.push((x) => f({ x }))
      if (k < n) node = math.derivative(node, 'x')
    }
    return out
  } catch {
    return null
  }
}

/** cₖ = f⁽ᵏ⁾(a)/k! */
export function taylorCoeffs(derivs: Fn[], a: number): number[] {
  let fact = 1
  return derivs.map((d, k) => d(a) / (fact *= k || 1))
}

/** Tₙ(x) = Σ_{k≤n} cₖ(x−a)ᵏ; n defaults to all coefficients. */
export function taylorEval(c: number[], a: number, x: number, n = c.length - 1): number {
  let s = 0
  for (let k = n; k >= 0; k--) s = s * (x - a) + c[k]
  return s
}
