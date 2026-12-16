import { polyFit, ridgeSolve, rms } from './leastSquaresFit.math'

const close = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 9))

test('line fit through (0,0), (1,1), (2,3)', () => {
  const r = polyFit([[0, 0], [1, 1], [2, 3]], 1)
  if ('error' in r) throw new Error(r.error)
  close(r.theta, [-1 / 6, 3 / 2])
  expect(rms([[0, 0], [1, 1], [2, 3]], r.theta)).toBeCloseTo(Math.sqrt(1 / 18), 9)
})

test('ridge on a single coefficient', () => close(ridgeSolve([[1], [1]], [1, 3], 2), [1]))

test('polynomial ridge skips the intercept', () => {
  // (AᵀA + diag(0,1))θ = Aᵀy with AᵀA = [3,3;3,5], Aᵀy = [4,7]
  const r = polyFit([[0, 0], [1, 1], [2, 3]], 1, 1)
  if ('error' in r) throw new Error(r.error)
  close(r.theta, [1 / 3, 1])
})

test('underdetermined and singular cases are reported', () => {
  expect(polyFit([[0, 0], [1, 1]], 2)).toEqual({ error: expect.stringMatching(/underdetermined/) })
  expect(polyFit([], 0)).toEqual({ error: expect.stringMatching(/underdetermined/) })
  expect(polyFit([[1, 0], [1, 1]], 1)).toEqual({ error: expect.stringMatching(/singular/) })
})
