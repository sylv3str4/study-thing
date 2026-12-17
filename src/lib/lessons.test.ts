import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { checkAnswer, math, parseAnswer, type AnswerType } from './checkAnswer'

// Every <Problem> in every lesson must have a unique id and an answer that parses as its type.
const files = readdirSync('content', { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => join('content', f))

const problems = files.flatMap((file) =>
  [...readFileSync(file, 'utf8').matchAll(/<Problem\b([^>]*)>([\s\S]*?)<\/Problem>/g)].map((m) => {
    const attr = (name: string) => m[1].match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
    const prompt = m[2].split(/<Solution\b/)[0]
    return { file, id: attr('id'), answer: attr('answer'), type: (attr('type') ?? 'expr') as AnswerType | 'self', prompt }
  }),
)

test('problem ids are present and unique', () => {
  const ids = problems.map((p) => p.id)
  expect(ids.every(Boolean)).toBe(true)
  expect(new Set(ids).size).toBe(ids.length)
  })

for (const p of problems.filter((q) => q.type !== 'self'))
  test(`${p.file} ${p.id} answer parses`, () => {
  expect(parseAnswer(p.answer ?? '', p.type as AnswerType)).toEqual({ ok: true })
  })

test('every <Connection to> points at an existing lesson', async () => {
  const { allLessons } = await import('./content')
  const keys = new Set(allLessons.map((l) => `${l.course}/${l.slug}`))
  const broken = allLessons.flatMap((l) => l.connections.filter((k) => !keys.has(k)).map((k) => `${l.course}/${l.slug} -> ${k}`))
  expect(broken).toEqual([])
})

test('every Connection callout gives a short why for the Connections page', async () => {
  const { allLessons } = await import('./content')
  const bad = allLessons.flatMap((l) =>
    l.connections
      .map((k) => [k, l.connectionNotes[k] ?? ''] as const)
      .filter(([, n]) => !n.endsWith('.') || n.length < 30 || n.length > 480 || (n.split('$').length - 1) % 2 !== 0)
      .map(([k, n]) => `${l.course}/${l.slug} -> ${k}: ${n.length} chars: ${n.slice(0, 80)}`),
  )
  expect(bad).toEqual([])
})

// A student who types the answer as a decimal, rounded to 3 significant figures, must be marked right.
for (const p of problems.filter((q) => (q.type === 'number' || q.type === 'vector') && /decimal|approximat|estimate|≈/i.test(q.prompt)))
  test(`${p.file} ${p.id} accepts a decimal rounded to 3+ significant figures`, () => {
    const v = math.evaluate(p.answer ?? '')
    const entries: number[] = typeof v === 'number' ? [v] : (math.flatten(math.matrix(v)).toArray() as number[])
    // 3 significant figures, but always with a decimal point (258.75 -> 258.8): whole numbers are checked exactly on purpose
    const typed = entries.map((x) => x.toFixed(Math.max(1, 2 - Math.floor(Math.log10(Math.abs(x) || 1)))))
    // integers or short exact decimals are typed as-is; only check entries that really need rounding
    if (typed.every((t, i) => Number(t) === entries[i])) return
    const input = p.type === 'number' ? typed[0] : `[${typed.join(', ')}]`
    expect(checkAnswer(input, p.answer ?? '', p.type as AnswerType)).toEqual({ ok: true })
  })
