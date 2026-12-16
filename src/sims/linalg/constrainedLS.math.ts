type V2 = [number, number]

/** min ‖x − b‖² s.t. cᵀx = d. Returns x̂ and z with 2(x̂ − b) + zc = 0. */
export function constrainedLS(c: number[], d: number, b: number[]): { x: V2; z: number } | { error: string } {
  const cc = c[0] * c[0] + c[1] * c[1]
  if (cc < 1e-12) return { error: 'c = 0: the constraint does not define a line' }
  const t = (d - (c[0] * b[0] + c[1] * b[1])) / cc
  return { x: [b[0] + t * c[0], b[1] + t * c[1]], z: -2 * t }
}
