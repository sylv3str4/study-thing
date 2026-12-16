import { compileFn, findDelta, riemannSum } from './math'

test('riemannSum endpoints and midpoint', () => {
  expect(riemannSum((x) => x * x, 0, 1, 1, 'right')).toBe(1)
  expect(riemannSum((x) => x * x, 0, 1, 1, 'left')).toBe(0)
  expect(Math.abs(riemannSum((x) => x * x, 0, 1, 1000, 'mid') - 1 / 3)).toBeLessThan(1e-6)
})

test('compileFn', () => {
  expect(compileFn('2*(')).toBeNull()
  expect(compileFn('x^2')!(3)).toBe(9)
  expect(compileFn('y+1')).toBeNull()
  expect(Number.isNaN(compileFn('sqrt(x)')!(-1))).toBe(true)
})

test('findDelta finds the largest working delta (within 5%)', () => {
  expect(findDelta((x) => 2 * x, 0, 0, 0.1)).toBeGreaterThan(0.05 * 0.95)
  expect(findDelta((x) => 2 * x, 0, 0, 0.1)).toBeLessThanOrEqual(0.05)
  const d = findDelta((x) => Math.sin(x) / x, 0, 1, 0.01)
  expect(d).toBeGreaterThan(0.245 * 0.95)
  expect(d).toBeLessThanOrEqual(0.2455)
})

test('findDelta returns null when the limit is wrong', () => {
  expect(findDelta((x) => x + 1, 0, 0, 0.1)).toBeNull()
})
