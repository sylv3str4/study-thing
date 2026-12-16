import { maxStretch, opNorm, pnorm } from './normBall.math'
import type { M2 } from './math'

test('p-norms of a vector', () => {
  expect(pnorm([3, -4, 0], 1)).toBe(7)
  expect(pnorm([3, -4, 0], 2)).toBeCloseTo(5, 12)
  expect(pnorm([3, -4, 0], Infinity)).toBe(4)
  expect(pnorm([0, 0], 3)).toBe(0)
})

test('closed-form operator norms', () => {
  const A: M2 = [[1, -2], [3, 4]]
  expect(opNorm(A, 1)).toBe(6)
  expect(opNorm(A, Infinity)).toBe(7)
  expect(opNorm([[2, 0], [0, -5]], 2)).toBeCloseTo(5, 12)
})

test('sampled max stretch agrees with the closed form', () => {
  for (const A of [[[1, -2], [3, 4]], [[1, 2], [0, 2]], [[2, 0], [0, -5]], [[1, 2], [2, 4]]] as M2[])
    for (const p of [1, 2, Infinity]) {
      const { value, x } = maxStretch(A, p)
      expect(Math.abs(value - opNorm(A, p))).toBeLessThan(1e-3)
      expect(pnorm(x, p)).toBeCloseTo(1, 12)
    }
})
