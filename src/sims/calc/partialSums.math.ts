/** Terms a₁…a_N and partial sums s₁…s_N. */
export function partialSums(a: (n: number) => number, N: number): { terms: number[]; sums: number[] } {
  const terms: number[] = []
  const sums: number[] = []
  let s = 0
  for (let n = 1; n <= N; n++) {
    const t = a(n)
    terms.push(t)
    sums.push((s += t))
  }
  return { terms, sums }
}
