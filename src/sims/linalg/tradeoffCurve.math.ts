type V = number[]
const sq = (a: V, b: V) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

/** Minimizer of ‖x−p‖² + λ‖x−q‖². */
export const xhat = (p: V, q: V, lambda: number): [number, number] => [(p[0] + lambda * q[0]) / (1 + lambda), (p[1] + lambda * q[1]) / (1 + lambda)]

/** [J₁, J₂] = [‖x̂−p‖², ‖x̂−q‖²]. */
export function objectives(p: V, q: V, lambda: number): [number, number] {
  const x = xhat(p, q, lambda)
  return [sq(x, p), sq(x, q)]
}
