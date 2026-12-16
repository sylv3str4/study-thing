import { confusion, errorRate, fitClassifier, roc } from './lsClassifier.math'

test('1-D LS classifier with zero intercept', () => {
  const t = fitClassifier([[-2], [-1], [1], [2]], [-1, -1, 1, 1])
  if ('error' in t) throw new Error(t.error)
  expect(t.theta[0]).toBeCloseTo(0.6, 12)
})

test('confusion counts and error rate', () => {
  expect(errorRate({ TP: 40, FN: 10, FP: 5, TN: 45 })).toBeCloseTo(0.15, 12)
  expect(confusion([0.5, -0.2, 0.1, -1], [1, 1, -1, -1], 0)).toEqual({ TP: 1, FN: 1, FP: 1, TN: 1 })
})

test('ROC runs from (1,1) to (0,0)', () => {
  const r = roc([1, 2, -1], [1, 1, -1], [-5, 5])
  expect(r).toEqual([[1, 1], [0, 0]])
})

test('singular features are reported', () => {
  expect(fitClassifier([[1, 1], [1, 1]], [1, -1])).toEqual({ error: expect.stringMatching(/singular/) })
})
