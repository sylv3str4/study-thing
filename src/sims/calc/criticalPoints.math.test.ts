import { compileFn } from './math'
import { criticalPoints, deriv, deriv2, roots, signIntervals, yRange } from './criticalPoints.math'

const f = compileFn('3x^4-4x^3-12x^2+5')!

test('derivatives of the quartic', () => {
  expect(deriv(f, 1)).toBeCloseTo(12 - 12 - 24, 4)
  expect(deriv2(f, 1)).toBeCloseTo(36 - 24 - 24, 3)
})

test('roots finds every sign change, including one on a grid point', () => {
  const r = roots((x) => x * x - 1, -5, 5)
  expect(r).toHaveLength(2)
  expect(r[0]).toBeCloseTo(-1, 8)
  expect(r[1]).toBeCloseTo(1, 8)
  expect(roots((x) => x * x + 1, -5, 5)).toEqual([])
})

test('classifies max, min and inflection points', () => {
  const c = criticalPoints(f, -4, 4)
  expect(c.minima.map((p) => p.x)).toEqual([expect.closeTo(-1, 4), expect.closeTo(2, 4)])
  expect(c.minima.map((p) => p.y)).toEqual([expect.closeTo(0, 4), expect.closeTo(-27, 4)])
  expect(c.maxima).toHaveLength(1)
  expect(c.maxima[0].x).toBeCloseTo(0, 4)
  expect(c.maxima[0].y).toBeCloseTo(5, 4)
  expect(c.inflections.map((p) => p.x)).toEqual([expect.closeTo((1 - Math.sqrt(7)) / 3, 4), expect.closeTo((1 + Math.sqrt(7)) / 3, 4)])
})

test('x^3 has an inflection but no extremum', () => {
  const c = criticalPoints(compileFn('x^3')!, -4, 4)
  expect(c.maxima).toEqual([])
  expect(c.minima).toEqual([])
  expect(c.inflections).toHaveLength(1)
})

test('signIntervals splits the range at roots', () => {
  expect(signIntervals((x) => x, -2, 2)).toEqual([
    { from: -2, to: expect.closeTo(0, 8), sign: -1 },
    { from: expect.closeTo(0, 8), to: 2, sign: 1 },
  ])
})

test('yRange covers the kept points and survives an all-NaN function', () => {
  const [lo, hi] = yRange(f, -4, 4, [-27, 5])
  expect(lo).toBeLessThan(-27)
  expect(hi).toBeGreaterThan(5)
  expect(yRange(() => NaN, 0, 1).every(Number.isFinite)).toBe(true)
})

test('a straight line has no numeric-noise critical or inflection points', () => {
  expect(criticalPoints(compileFn('x')!, -4, 4)).toEqual({ minima: [], maxima: [], inflections: [] })
  expect(criticalPoints(compileFn('5')!, -4, 4)).toEqual({ minima: [], maxima: [], inflections: [] })
})
