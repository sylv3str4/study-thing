import { descent, fValue, grad, levelCurve, minimizer } from './hyperplaneGradient.math'

const H = [[2, 0], [0, 6]] as [[number, number], [number, number]]
const c: [number, number] = [0, 0]

test('f and its gradient', () => {
  expect(fValue(H, c, [1, 1])).toBeCloseTo(4)
  expect(grad(H, c, [1, 1])).toEqual([2, 6])
  expect(grad([[1, 2], [0, 1]], [1, 0], [1, 1])).toEqual([3, 2]) // nonsymmetric H is symmetrized
})

test('GD on diag(2,6) converges for α=0.3 and diverges for α=0.4', () => {
  const ok = descent(H, c, [2, 1], 0.3)
  expect(ok.path).toHaveLength(31)
  expect(ok.converges).toBe(true)
  expect(ok.steps).toBeGreaterThan(30)
  const bad = descent(H, c, [2, 1], 0.4)
  expect(bad.converges).toBe(false)
  expect(bad.steps).toBeNull()
  expect(descent(H, c, [0, 0], 0.3).steps).toBe(0)
})

test('minimizer and level curves', () => {
  expect(minimizer(H, [-2, 6])).toEqual([1, -1])
  expect(minimizer([[1, 1], [1, 1]], c)).toBeNull()
  const curve = levelCurve([[2, 1], [1, 2]], [1, 0], 3)!
  const xs = minimizer([[2, 1], [1, 2]], [1, 0])!
  const fmin = fValue([[2, 1], [1, 2]], [1, 0], xs)
  for (const t of [0, 1, 2.5]) expect(fValue([[2, 1], [1, 2]], [1, 0], curve(t)) - fmin).toBeCloseTo(3)
  expect(levelCurve([[1, 0], [0, -1]], c, 1)).toBeNull() // indefinite: no ellipse
})
