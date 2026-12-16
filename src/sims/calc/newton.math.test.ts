import { compileFn } from './math'
import { newton } from './newton.math'

test('converges to √2', () => {
  const r = newton(compileFn('x^2-2')!, 1, 2)
  expect(r.xs).toHaveLength(3)
  expect(r.xs[2]).toBeCloseTo(1.41667, 5)
  expect(newton(compileFn('x^2-2')!, 1, 20).status).toBe('converged')
})

test('x^3-2x-5 from 2', () => {
  expect(newton(compileFn('x^3-2x-5')!, 2, 2).xs[2]).toBeCloseTo(2.0946, 4)
})

test("reports f′=0 without throwing", () => {
  const r = newton(compileFn('x^2-2')!, 0, 5)
  expect(r.status).toBe('flat')
  expect(r.xs).toEqual([0])
})

test('reports divergence for cbrt', () => {
  const r = newton(compileFn('cbrt(x)')!, 1, 6)
  expect(r.status).toBe('diverged')
  expect(r.xs[1]).toBeCloseTo(-2, 4)
})

test('non-finite f is reported as diverged', () => {
  expect(newton(compileFn('sqrt(x)')!, -1, 3).status).toBe('diverged')
})
