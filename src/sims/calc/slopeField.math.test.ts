import { compileWith } from './math'
import { clipFn, clipToView, euler } from './slopeField.math'

test('euler for y\' = y matches (1.1)^10', () => {
  const pts = euler((_x, y) => y, 0, 1, 0.1, 10)
  expect(pts).toHaveLength(11)
  expect(pts[10][0]).toBeCloseTo(1, 12)
  expect(pts[10][1]).toBeCloseTo(1.1 ** 10, 12)
})

test('euler stops at the first non-finite value', () => {
  expect(euler((_x, y) => 1 / (y - 1), 0, 1, 0.1, 10)).toHaveLength(1)
})

test('compileWith validates symbols', () => {
  expect(compileWith('x - y', ['x', 'y'])!({ x: 3, y: 1 })).toBe(2)
  expect(compileWith('x + z', ['x', 'y'])).toBeNull()
  expect(compileWith('2*(', ['n'])).toBeNull()
  expect(compileWith('1/n!', ['n'])!({ n: 3 })).toBeCloseTo(1 / 6, 12)
})

test('clipToView drops everything from the first point far outside the view', () => {
  const path: [number, number][] = [[0, 1], [1, 5], [2, 50], [3, 1e40], [4, 1e60]]
  expect(clipToView(path, -4, 4)).toEqual([[0, 1], [1, 5], [2, 50]])
  expect(clipToView([[0, 1], [1, 2]], -4, 4)).toEqual([[0, 1], [1, 2]])
})

test('clipFn returns NaN far outside the view so plots never emit huge coordinates', () => {
  const f = clipFn((x) => Math.exp(x ** 3 / 3), -4, 4)
  expect(f(1)).toBeCloseTo(Math.exp(1 / 3), 12)
  expect(f(9)).toBeNaN()
})
