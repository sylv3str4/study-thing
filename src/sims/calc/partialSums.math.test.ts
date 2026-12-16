import { partialSums } from './partialSums.math'

test('telescoping and geometric partial sums', () => {
  const t = partialSums((n) => 1 / (n * (n + 1)), 100)
  expect(t.terms).toHaveLength(100)
  expect(t.sums[99]).toBeCloseTo(100 / 101, 12)
  const g = partialSums((n) => 0.5 ** n, 20)
  expect(g.terms[0]).toBe(0.5)
  expect(g.sums[19]).toBeCloseTo(1 - 2 ** -20, 12)
})
