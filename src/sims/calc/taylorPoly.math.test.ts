import { taylorCoefficients, taylorEval } from './taylorPoly.math'

test('Taylor coefficients of e^x at 0 are 1/k!', () => {
  const c = taylorCoefficients('exp(x)', 0, 6)!
  let fact = 1
  c.forEach((ck, k) => expect(ck).toBeCloseTo(1 / (fact *= k || 1), 9))
})

test('T4 of cos at 0, evaluated at 0.5', () => {
  const c = taylorCoefficients('cos(x)', 0, 4)!
  expect(taylorEval(c, 0, 0.5)).toBeCloseTo(1 - 0.125 + 0.0026041667, 9)
  expect(taylorEval(c, 0, 0.5, 2)).toBeCloseTo(1 - 0.125, 12)
})

test('bad input returns null', () => {
  expect(taylorCoefficients('2*(', 0, 3)).toBeNull()
  expect(taylorCoefficients('y+1', 0, 3)).toBeNull()
})

test('high orders stay fast and correct (atan, 1/(1-x) to order 15)', () => {
  const t = performance.now()
  const c = taylorCoefficients('atan(x)', 0, 15)!
  const g = taylorCoefficients('1/(1-x)', 0, 15)!
  expect(performance.now() - t).toBeLessThan(500)
  expect(c[15]).toBeCloseTo(-1 / 15, 9)
  expect(c[13]).toBeCloseTo(1 / 13, 9)
  expect(c[14]).toBeCloseTo(0, 9)
  expect(g[15]).toBeCloseTo(1, 9)
})

test('centers near a singularity shrink the circle instead of returning wrong values', () => {
  const c = taylorCoefficients('log(x)', 0.2, 3)! // ln x at 0.2: c = [ln 0.2, 5, -12.5, 125/3]
  expect(c[0]).toBeCloseTo(Math.log(0.2), 8)
  expect(c[1]).toBeCloseTo(5, 6)
  expect(c[2]).toBeCloseTo(-12.5, 5)
  expect(c[3]).toBeCloseTo(125 / 3, 4)
  const d = taylorCoefficients('1/(1-x)', 0.9, 2)! // 1/(1-x) at 0.9: c_k = 10^(k+1)
  expect(d[2]).toBeCloseTo(1000, 3)
})

test('undefined at the center gives non-finite coefficients', () => {
  const c = taylorCoefficients('log(x)', 0, 2)!
  expect(c.every(Number.isFinite)).toBe(false)
})
