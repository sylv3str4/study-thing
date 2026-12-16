/** Euler's method: up to `steps` steps of size h from (x0, y0); stops early at the first non-finite slope. */
export function euler(F: (x: number, y: number) => number, x0: number, y0: number, h: number, steps: number): [number, number][] {
  const pts: [number, number][] = [[x0, y0]]
  let [x, y] = [x0, y0]
  for (let i = 0; i < steps; i++) {
    const s = F(x, y)
    if (!Number.isFinite(s)) break
    ;[x, y] = [x0 + (i + 1) * h, y + h * s]
    pts.push([x, y])
  }
  return pts
}
