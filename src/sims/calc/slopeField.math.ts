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

/** Drops a path from its first point more than 10 view-heights outside [yl, yr] on; huge values break SVG paths. */
export function clipToView(path: [number, number][], yl: number, yr: number): [number, number][] {
  const margin = 10 * (yr - yl)
  const i = path.findIndex(([, y]) => y > yr + margin || y < yl - margin)
  return i === -1 ? path : path.slice(0, i)
}

/** Wraps f to give NaN more than 10 view-heights outside [yl, yr] (same reason as clipToView). */
export function clipFn(f: (x: number) => number, yl: number, yr: number): (x: number) => number {
  const margin = 10 * (yr - yl)
  return (x) => {
    const y = f(x)
    return y > yr + margin || y < yl - margin ? NaN : y
  }
}
