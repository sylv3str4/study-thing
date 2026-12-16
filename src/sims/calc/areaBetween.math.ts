import { simpson } from './math'

type Fn = (x: number) => number
const N = 2000 // Simpson panels: plenty for smooth integrands on a lesson-sized interval

export const areaBetween = (f: Fn, g: Fn, a: number, b: number) => simpson((x) => Math.abs(f(x) - g(x)), a, b, N)

/** Rotate the region about the x-axis: outer/inner radii |f|, |g|. */
export const washerVolume = (f: Fn, g: Fn, a: number, b: number) => Math.PI * simpson((x) => Math.abs(f(x) ** 2 - g(x) ** 2), a, b, N)

/** Rotate the region about the y-axis: radius |x|, height |f − g|. */
export const shellVolume = (f: Fn, g: Fn, a: number, b: number) => 2 * Math.PI * simpson((x) => Math.abs(x) * Math.abs(f(x) - g(x)), a, b, N)

export function polygonLength(f: Fn, a: number, b: number, n: number): number {
  const dx = (b - a) / n
  let L = 0
  for (let i = 0; i < n; i++) L += Math.hypot(dx, f(a + (i + 1) * dx) - f(a + i * dx))
  return L
}

export const arcLength = (f: Fn, a: number, b: number) => polygonLength(f, a, b, 100000)
