type Fn = (x: number) => number

function asr(f: Fn, a: number, b: number, eps: number, whole: number, fa: number, fm: number, fb: number, depth: number): number {
  const m = (a + b) / 2
  const flm = f((a + m) / 2)
  const frm = f((m + b) / 2)
  if (!Number.isFinite(flm) || !Number.isFinite(frm)) return NaN
  const left = ((m - a) / 6) * (fa + 4 * flm + fm)
  const right = ((b - m) / 6) * (fm + 4 * frm + fb)
  const d = left + right - whole
  if (depth <= 0 || Math.abs(d) <= 15 * eps) return left + right + d / 15
  return asr(f, a, m, eps / 2, left, fa, flm, fm, depth - 1) + asr(f, m, b, eps / 2, right, fm, frm, fb, depth - 1)
}

/** ∫_a^b f by adaptive Simpson. NaN if f is undefined anywhere it looks. */
export function integrate(f: Fn, a: number, b: number, eps = 1e-10): number {
  if (a === b) return 0
  const fa = f(a)
  const fb = f(b)
  const fm = f((a + b) / 2)
  if (![fa, fm, fb].every(Number.isFinite)) return NaN
  return asr(f, a, b, eps, ((b - a) / 6) * (fa + 4 * fm + fb), fa, fm, fb, 40)
}

/** g(x) = ∫_a^x f at each x in the sorted list xs (xs[0] may differ from a). */
export function accumulate(f: Fn, a: number, xs: number[]): number[] {
  const out: number[] = []
  let acc = 0
  let prev = a
  for (const x of xs) {
    acc += integrate(f, prev, x)
    prev = x
    out.push(acc)
  }
  return out
}
