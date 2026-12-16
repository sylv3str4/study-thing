import { coords, independent } from './spanBasis.math'

test('coordinates by Cramer rule', () => {
  const c = coords([1, 1], [1, -1], [5, 1])!
  expect(c[0]).toBeCloseTo(3, 12)
  expect(c[1]).toBeCloseTo(2, 12)
})

test('dependent or zero vectors are not a basis', () => {
  expect(independent([2, 1], [1, 2])).toBe(true)
  expect(independent([1, 2], [2, 4])).toBe(false)
  expect(independent([0, 0], [1, 0])).toBe(false)
  expect(independent([1, 0], [1, 0.01])).toBe(false) // |det| below 0.05·‖v1‖‖v2‖
  expect(coords([1, 2], [2, 4], [1, 1])).toBeNull()
})
