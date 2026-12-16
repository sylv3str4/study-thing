import { compileWith } from './math'
import { euler } from './slopeField.math'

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
