import { apply, det, mul, realEigen, svd2, type M2, type V2 } from './math'

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9
const nearV = (a: V2, b: V2) => near(a[0], b[0]) && near(a[1], b[1])
const scale = (k: number, v: V2): V2 => [k * v[0], k * v[1]]

test('det and apply', () => {
  expect(det([[2, 1], [1, 2]])).toBe(3)
  expect(apply([[1, 1], [0, 1]], [0, 1])).toEqual([1, 1])
})

test('realEigen of a symmetric matrix', () => {
  const m: M2 = [[2, 1], [1, 2]]
  const eig = realEigen(m)
  expect(eig.map((e) => e.value)).toEqual([3, 1]) // descending
  for (const { value, vector } of eig) {
    expect(nearV(apply(m, vector), scale(value, vector))).toBe(true)
    expect(near(Math.hypot(...vector), 1)).toBe(true)
  }
})

test('realEigen edge cases', () => {
  expect(realEigen([[0, -1], [1, 0]])).toEqual([]) // rotation: complex
  expect(realEigen([[2, 0], [0, 2]]).length).toBeGreaterThanOrEqual(1) // repeated, no crash
  const defective = realEigen([[1, 1], [0, 1]]) // one eigenvector only
  expect(defective.length).toBe(1)
  expect(nearV(defective[0].vector, [1, 0])).toBe(true)
  const upper = realEigen([[1, 2], [0, 3]]) // b != 0, c == 0
  expect(upper.map((e) => e.value)).toEqual([3, 1])
  for (const { value, vector } of upper) expect(nearV(apply([[1, 2], [0, 3]], vector), scale(value, vector))).toBe(true)
})

test('svd2 reconstructs A = U Σ Vᵀ with σ1 ≥ σ2 ≥ 0', () => {
  for (const A of [[[3, 0], [4, 5]], [[1, 2], [2, 4]], [[0, -1], [1, 0]], [[0, 0], [0, 0]], [[2, 0], [0, -5]]] as M2[]) {
    const { U, s, V } = svd2(A)
    expect(s[0]).toBeGreaterThanOrEqual(s[1])
    expect(s[1]).toBeGreaterThanOrEqual(0)
    const S: M2 = [[s[0], 0], [0, s[1]]]
    const Vt: M2 = [[V[0][0], V[1][0]], [V[0][1], V[1][1]]]
    const R = mul(mul(U, S), Vt)
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) expect(near(R[i][j], A[i][j])).toBe(true)
    const Ut: M2 = [[U[0][0], U[1][0]], [U[0][1], U[1][1]]]
    const I = mul(Ut, U)
    expect(near(I[0][0], 1) && near(I[1][1], 1) && near(I[0][1], 0)).toBe(true)
  }
  expect(svd2([[2, 0], [0, -5]]).s).toEqual([5, 2])
})
