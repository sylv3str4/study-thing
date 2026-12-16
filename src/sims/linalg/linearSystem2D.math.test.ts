import { classify } from './linearSystem2D.math'

test('unique solution', () => {
  const r = classify([[2, 1], [1, 3]], [5, 10])
  expect(r.kind).toBe('unique')
  if (r.kind === 'unique') {
    expect(r.x[0]).toBeCloseTo(1)
    expect(r.x[1]).toBeCloseTo(3)
  }
})

test('singular systems', () => {
  expect(classify([[1, 2], [2, 4]], [3, 6]).kind).toBe('infinite')
  expect(classify([[1, 2], [2, 4]], [3, 7]).kind).toBe('none')
  expect(classify([[1, 0], [0, 0]], [1, 1]).kind).toBe('none')
  expect(classify([[0, 0], [0, 0]], [0, 0]).kind).toBe('infinite')
  expect(classify([[0, 0], [0, 0]], [1, 0]).kind).toBe('none')
})
