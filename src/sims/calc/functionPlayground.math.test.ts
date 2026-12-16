import { compileFn } from './math'
import { crossings, symmetry, transform } from './functionPlayground.math'

test('horizontal line y=1 crosses x^2 twice and x^3 once', () => {
  expect(crossings(compileFn('x^2')!, 1, -5, 5)).toBe(2)
  expect(crossings(compileFn('x^3')!, 1, -5, 5)).toBe(1)
  expect(crossings(compileFn('x^2')!, -1, -5, 5)).toBe(0)
})

test('symmetry', () => {
  expect(symmetry(compileFn('x^2')!)).toBe('even')
  expect(symmetry(compileFn('x^3')!)).toBe('odd')
  expect(symmetry(compileFn('x^2+x')!)).toBe('neither')
  expect(symmetry(compileFn('sqrt(x)')!)).toBe('neither')
})

test('transform builds a·f(b(x−c))+d', () => {
  const g = transform(compileFn('x^2')!, 2, 3, 1, -1)
  expect(g(2)).toBe(2 * 9 - 1)
})
