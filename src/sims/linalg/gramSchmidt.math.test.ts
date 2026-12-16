import { gramSchmidt } from './gramSchmidt.math'

test('GS on [3,4], [1,0]', () => {
  const g = gramSchmidt([3, 4], [1, 0])
  expect(g.dependent).toBe(false)
  expect(g.q1![0]).toBeCloseTo(0.6)
  expect(g.q1![1]).toBeCloseTo(0.8)
  expect(g.proj[0]).toBeCloseTo(0.36)
  expect(g.q2![0]).toBeCloseTo(0.8)
  expect(g.q2![1]).toBeCloseTo(-0.6)
  const R = g.R.flat()
  ;[5, 0.6, 0, 0.8].forEach((v, i) => expect(R[i]).toBeCloseTo(v))
})

test('GS reports dependent and zero vectors', () => {
  const g = gramSchmidt([1, 2], [-2, -4])
  expect(g.dependent).toBe(true)
  expect(g.q2).toBeNull()
  expect(g.R[1][1]).toBeCloseTo(0)
  expect(gramSchmidt([0, 0], [1, 0]).q1).toBeNull()
})
