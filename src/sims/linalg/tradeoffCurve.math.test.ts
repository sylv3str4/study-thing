import { objectives, xhat } from './tradeoffCurve.math'

test('x̂(λ=1) is the midpoint', () => {
  expect(xhat([2, 4], [0, 0], 1)).toEqual([1, 2])
  expect(objectives([2, 4], [0, 0], 1)).toEqual([5, 5])
})
