import { classify, eig2, iterate, PRESETS, rk4Step } from './dynamics.math'

test('leslie eigenvalues ±√2, spectral radius √2', () => {
  const e = eig2(PRESETS.leslie as number[][])
  expect(e.map((z) => z.re).sort()).toEqual([-Math.SQRT2, Math.SQRT2].map((v) => expect.closeTo(v, 12)))
  expect(e.every((z) => z.im === 0)).toBe(true)
  expect(classify(e, 'discrete').radius).toBeCloseTo(Math.SQRT2, 12)
})

test('spiral eigenvalues 0.8 ± 0.5i', () => {
  const e = eig2(PRESETS.spiral as number[][])
  expect(e[0].re).toBeCloseTo(0.8, 12)
  expect(Math.abs(e[0].im)).toBeCloseTo(0.5, 12)
  expect(e[1].im).toBeCloseTo(-e[0].im, 12)
})

test('pagerank converges to [12,4,9,6]/31', () => {
  const x = iterate(PRESETS.pagerank, [0.25, 0.25, 0.25, 0.25], 200, 'discrete', true).at(-1)!
  ;[12, 4, 9, 6].forEach((v, i) => expect(Math.abs(x[i] - v / 31)).toBeLessThan(1e-6))
})

test('RK4 on xdot = -x for t = 1', () => {
  let x = [1, 0]
  for (let i = 0; i < 20; i++) x = rk4Step([[-1, 0], [0, -1]], x, 0.05)
  expect(Math.abs(x[0] - Math.exp(-1))).toBeLessThan(1e-6)
})

test('classification', () => {
  const z = (re: number, im = 0) => ({ re, im })
  expect(classify([z(0.9), z(-0.5)], 'discrete').stable).toBe(true)
  expect(classify([z(0.8, 0.7), z(0.8, -0.7)], 'discrete').stable).toBe(false) // |λ| > 1
  expect(classify([z(-0.1, 2), z(-0.1, -2)], 'continuous').stable).toBe(true)
  expect(classify([z(0.5), z(-3)], 'continuous').stable).toBe(false)
  expect(classify([z(0.5), z(-3)], 'continuous').radius).toBe(0.5) // max Re λ
})
