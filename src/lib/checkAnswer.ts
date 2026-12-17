// shortcut: answers are client-side and visible in devtools; move server-side if this becomes multi-user
import { all, create, type EvalFunction } from 'mathjs'

export type AnswerType = 'number' | 'expr' | 'vector' | 'matrix'
export type CheckResult = { ok: boolean; error?: string }

export const math = create(all)
math.import({ ln: math.log }, { override: true })

const SAMPLES = Array.from({ length: 10 }, (_, i) => 0.1 + i * 0.29 + 0.0137) // within [0.1, 3]
const MIN_VALID = 5

const STRICT = 1e-6
// strict: absolute near 0, relative above 1; typed decimals: purely relative, so 0.263 isn't judged as loosely as 263
const closeTo = (tol: number) => (a: number, b: number) =>
  Math.abs(a - b) <= tol * (tol === STRICT ? Math.max(1, Math.abs(a), Math.abs(b)) : Math.max(Math.abs(a), Math.abs(b)))

/** A typed decimal with s >= 3 significant figures is judged to its own precision: relative error up to 5·10^-s,
 * the most rounding can cost at s figures. Exact forms (fractions, integers, short decimals like 0.5) stay strict. */
export function toleranceFor(input: string): number {
  const sigs = (input.match(/\d*\.\d+|\d+\.\d*/g) ?? [])
    .map((lit) => lit.replace('.', '').replace(/^0+/, '').length)
    .filter((s) => s >= 3)
  return sigs.length ? Math.max(STRICT, 5 * 10 ** -Math.min(...sigs) + 1e-12) : STRICT
}

/** Drops a leading "y =", "f(x) =" or "v =" so students can write the answer the way the problem phrases it. */
const stripName = (input: string) => input.replace(/^\s*[a-zA-Z]\w*(\([^()]*\))?\s*=(?!=)/, '')
/** mathjs parser messages, rewritten for a student: what's wrong and how to fix it, never a character position. */
const PLAIN: [RegExp, string | ((m: RegExpMatchArray) => string)][] = [
  [/^(Parenthesis \) expected|End of matrix \] expected)/, "A bracket isn't closed. Check your ( ) and [ ]."],
  [/^Unexpected operator [)\]]/, 'There is an extra closing bracket.'],
  [/^Unexpected operator ,/, 'To give several values, put them in brackets: [a, b].'],
  [/^Unexpected end of expression/, 'The answer looks unfinished. Something is missing at the end.'],
  [/^Value expected/, 'Two operators in a row. Something is missing between them.'],
  [/^(Column )?[Dd]imension(s)? mismatch/, 'Every row needs the same number of entries.'],
  [/^Undefined symbol (\w+)/, (m) => `Unknown name ${m[1]}. Use numbers and functions like sqrt(), pi, e.`],
  [/\(char \d+\)$/, "Couldn't read that. Check it against the format under the answer box."],
]
function errorOf(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e)
  for (const [re, plain] of PLAIN) {
    const m = msg.match(re)
    if (m) return typeof plain === 'string' ? plain : plain(m)
  }
  return msg
}

function toNumber(v: unknown): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  throw new Error('Expected a single real number')
}

/** Evaluates a constant vector/matrix; returns its entries and shape. Vectors are flattened to 1-D. */
function toArray(v: unknown, type: 'vector' | 'matrix'): { size: number[]; flat: number[] } {
  const example = type === 'vector' ? 'Expected a vector like [1,2]' : 'Expected a matrix like [1,2;3,4]'
  if (!Array.isArray(v) && !math.isMatrix(v)) throw new Error(example)
  const m = math.matrix(v as never)
  let size = m.size()
  if (size.length === 1 && type === 'matrix') throw new Error('Expected a matrix like [1,2;3,4]')
  if (type === 'vector') {
    if (size.length === 2 && Math.min(...size) === 1) size = [size[0] * size[1]]
    if (size.length !== 1) throw new Error('Expected a vector like [1,2]')
  }
  const flat = (m.toArray() as unknown[]).flat(2).map(toNumber)
  return { size, flat }
}

export function compileExpr(src: string): EvalFunction {
  if (!src.trim()) throw new Error('Enter an answer')
  const node = math.parse(src)
  const unknown = node
    .filter((n) => n.type === 'SymbolNode' && !(n as unknown as { name: string }).name.match(/^x$/))
    .map((n) => (n as unknown as { name: string }).name)
    .filter((name) => !(name in math) || typeof (math as unknown as Record<string, unknown>)[name] === 'undefined')
  if (unknown.length) throw new Error(`Unknown name ${unknown[0]}. Use x as the variable.`)
  return node.compile()
}

export function evalAt(f: EvalFunction, x: number): number {
  const v = f.evaluate({ x })
  return typeof v === 'number' ? v : NaN
}

function evalConstant(src: string): unknown {
  if (!src.trim()) throw new Error('Enter an answer')
  return math.evaluate(src)
}

/** Checks that an answer string parses as the given type (used to validate lesson content). */
export function parseAnswer(src: string, type: AnswerType): CheckResult {
  try {
    if (type === 'expr') {
      const f = compileExpr(src)
      const valid = SAMPLES.filter((x) => Number.isFinite(evalAt(f, x))).length
      if (valid < MIN_VALID) throw new Error('Expression is undefined on most of [0.1, 3]')
    } else if (type === 'number') toNumber(evalConstant(src))
    else toArray(evalConstant(src), type)
    return { ok: true }
  } catch (e) {
    return { ok: false, error: errorOf(e) }
  }
}

export function checkAnswer(input: string, answer: string, type: AnswerType): CheckResult {
  input = stripName(input)
  const close = closeTo(toleranceFor(input))
  try {
    if (type === 'expr') {
      const f = compileExpr(input)
      const g = compileExpr(answer)
      let valid = 0
      for (const x of SAMPLES) {
        const a = evalAt(f, x)
        const b = evalAt(g, x)
        if (!Number.isFinite(a) || !Number.isFinite(b)) continue
        valid++
        if (!close(a, b)) return { ok: false }
      }
      if (valid < MIN_VALID) return { ok: false, error: 'Could not compare these expressions' }
      return { ok: true }
    }
    if (type === 'number') return { ok: close(toNumber(evalConstant(input)), toNumber(evalConstant(answer))) }
    const a = toArray(evalConstant(input), type)
    const b = toArray(evalConstant(answer), type)
    if (a.size.join('x') !== b.size.join('x'))
      return {
        ok: false,
        error:
          type === 'vector'
            ? `This needs ${b.size[0]} entries; you gave ${a.size[0]}.`
            : `This needs a ${b.size.join('×')} matrix; you gave ${a.size.join('×')}.`,
      }
    return { ok: a.flat.every((v, i) => close(v, b.flat[i])) }
  } catch (e) {
    return { ok: false, error: errorOf(e) }
  }
}
