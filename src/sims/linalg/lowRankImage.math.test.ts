import { energy, reconstruct, svd } from './lowRankImage.math'

const A = [[4, 4, 0], [3, 3, 0], [0, 0, 2]]

test('singular values sorted descending', () => {
  const { s } = svd(A)
  ;[5 * Math.SQRT2, 2, 0].forEach((v, i) => expect(s[i]).toBeCloseTo(v, 9))
})

test('rank-1 reconstruction', () => {
  const R = reconstruct(svd(A), 1)
  const want = [[4, 4, 0], [3, 3, 0], [0, 0, 0]]
  R.forEach((row, i) => row.forEach((v, j) => expect(v).toBeCloseTo(want[i][j], 9)))
})

test('energy ratio', () => {
  expect(energy([5, 3, 1], 2)).toBeCloseTo(34 / 35, 12)
})

test('full-rank reconstruction of a random 8x8', () => {
  let seed = 1
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
  const M = Array.from({ length: 8 }, () => Array.from({ length: 8 }, rnd))
  const R = reconstruct(svd(M), 8)
  R.forEach((row, i) => row.forEach((v, j) => expect(Math.abs(v - M[i][j])).toBeLessThan(1e-8)))
})
