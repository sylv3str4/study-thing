import { compileFn } from './math'
import { accumulate, integrate } from './accumulation.math'

test('∫_0^3 t^2 = 9', () => {
  expect(Math.abs(integrate(compileFn('x^2')!, 0, 3) - 9)).toBeLessThan(1e-6)
  expect(integrate(compileFn('x^2')!, 3, 0)).toBeCloseTo(-9, 6)
})

test('tail of x^-2 approaches 1', () => {
  const f = compileFn('x^-2')!
  expect(integrate(f, 1, 1000)).toBeCloseTo(0.999, 6)
  expect(integrate(f, 1, 1e6)).toBeCloseTo(1, 5)
})

test('tail of 1/x grows like ln t', () => {
  const f = compileFn('1/x')!
  for (const t of [10, 1000, 1e5]) expect(integrate(f, 1, t)).toBeCloseTo(Math.log(t), 6)
})

test('accumulate tabulates g on a grid', () => {
  const g = accumulate(compileFn('x^2')!, 0, [0, 1, 2, 3])
  expect(g.map((v) => +v.toFixed(6))).toEqual([0, 1 / 3, 8 / 3, 9].map((v) => +v.toFixed(6)))
})

test('NaN integrand gives NaN, no throw', () => {
  expect(integrate(compileFn('sqrt(x)')!, -2, -1)).toBeNaN()
})
