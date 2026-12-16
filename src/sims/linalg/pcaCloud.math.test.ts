import { covariance, mulberry32, pca } from './pcaCloud.math'

test('covariance divides by m', () => {
  const C = covariance([[1, 1], [-1, -1], [2, 0], [-2, 0]])
  expect(C[0][0]).toBeCloseTo(5 / 2, 12)
  expect(C[0][1]).toBeCloseTo(1 / 2, 12)
  expect(C[1][0]).toBeCloseTo(1 / 2, 12)
  expect(C[1][1]).toBeCloseTo(1 / 2, 12)
})

test('PC1 and explained ratio', () => {
  const p = pca([[2, 0], [-2, 0], [0, 1], [0, -1]])!
  expect(p.pc1[0]).toBeCloseTo(1, 12)
  expect(p.pc1[1]).toBeCloseTo(0, 12)
  expect(p.ratio).toBeCloseTo(0.8, 12)
  expect(pca([])).toBeNull()
})

test('seeded PRNG is deterministic', () => {
  const a = mulberry32(7), b = mulberry32(7)
  const xs = [a(), a(), a()]
  expect([b(), b(), b()]).toEqual(xs)
  xs.forEach((x) => expect(x >= 0 && x < 1).toBe(true))
})
