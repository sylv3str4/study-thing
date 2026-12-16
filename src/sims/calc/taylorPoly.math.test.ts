import { taylorCoeffs, taylorDerivs, taylorEval } from './taylorPoly.math'

const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1))

test('taylor coefficients of e^x at 0 are 1/k!', () => {
  const c = taylorCoeffs(taylorDerivs('exp(x)', 6)!, 0)
  c.forEach((ck, k) => expect(ck).toBeCloseTo(1 / fact(k), 12))
})

test('T4 of cos at 0, evaluated at 0.5', () => {
  const c = taylorCoeffs(taylorDerivs('cos(x)', 4)!, 0)
  expect(taylorEval(c, 0, 0.5)).toBeCloseTo(1 - 0.125 + 0.0026041667, 9)
  expect(taylorEval(c, 0, 0.5, 2)).toBeCloseTo(1 - 0.125, 12)
})

test('bad expressions give null', () => {
  expect(taylorDerivs('2*(', 3)).toBeNull()
  expect(taylorDerivs('y+1', 3)).toBeNull()
})
