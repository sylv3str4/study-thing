import { math } from '../../lib/checkAnswer'
import { ridgeSolve } from './leastSquaresFit.math'

export type Confusion = { TP: number; FN: number; FP: number; TN: number }

/** Least-squares fit of the ±1 labels on the given feature rows (include a 1 column for an intercept). */
export function fitClassifier(features: number[][], labels: number[]): { theta: number[] } | { error: string } {
  if (features.length < (features[0]?.length ?? 1)) return { error: 'singular: need at least as many points as features' }
  const G = math.multiply(math.transpose(features), features) as number[][]
  // det(G)/∏Gᵢᵢ lies in [0, 1] (Hadamard) and is scale-free, so a fixed tolerance works.
  const ratio = (math.det(G) as number) / G.reduce((p, r, i) => p * r[i], 1)
  if (!(ratio > 1e-9)) return { error: 'singular: points are collinear, no unique fit' }
  return { theta: ridgeSolve(features, labels, 0) }
}

/** Predict +1 when score ≥ α. */
export function confusion(scores: number[], labels: number[], alpha: number): Confusion {
  const c = { TP: 0, FN: 0, FP: 0, TN: 0 }
  scores.forEach((s, i) => {
    const pos = s >= alpha
    if (labels[i] > 0) pos ? c.TP++ : c.FN++
    else pos ? c.FP++ : c.TN++
  })
  return c
}

export const errorRate = (c: Confusion) => (c.FN + c.FP) / (c.TP + c.FN + c.FP + c.TN)

/** [false positive rate, true positive rate] at each α. NaN when a class is missing. */
export const roc = (scores: number[], labels: number[], alphas: number[]) =>
  alphas.map((a) => {
    const c = confusion(scores, labels, a)
    return [c.FP / (c.FP + c.TN), c.TP / (c.TP + c.FN)]
  })
