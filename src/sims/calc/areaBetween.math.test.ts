import { arcLength, areaBetween, polygonLength, shellVolume, washerVolume } from './areaBetween.math'

const zero = () => 0

test('area between x and x^2 on [0,1]', () => {
  expect(areaBetween((x) => x, (x) => x * x, 0, 1)).toBeCloseTo(1 / 6, 9)
  expect(areaBetween((x) => x * x, (x) => x, 0, 1)).toBeCloseTo(1 / 6, 9)
})

test('washer and shell volumes', () => {
  expect(washerVolume(Math.sqrt, zero, 0, 1)).toBeCloseTo(Math.PI / 2, 9)
  expect(shellVolume((x) => 2 * x * x - x ** 3, zero, 0, 2)).toBeCloseTo((16 * Math.PI) / 5, 9)
})

test('arc length of x^(3/2) on [1,4], polygon converges', () => {
  const f = (x: number) => x ** 1.5
  const L = (80 * Math.sqrt(10) - 13 * Math.sqrt(13)) / 27
  expect(arcLength(f, 1, 4)).toBeCloseTo(L, 6)
  expect(polygonLength(f, 1, 4, 1)).toBeLessThan(polygonLength(f, 1, 4, 4))
  expect(Math.abs(polygonLength(f, 1, 4, 1000) - L)).toBeLessThan(1e-5)
})
