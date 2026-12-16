import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { parseAnswer, type AnswerType } from './checkAnswer'

// Every <Problem> in every lesson must have a unique id and an answer that parses as its type.
const files = readdirSync('content', { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => join('content', f))

const problems = files.flatMap((file) =>
  [...readFileSync(file, 'utf8').matchAll(/<Problem\b([^>]*)>/g)].map((m) => {
    const attr = (name: string) => m[1].match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
    return { file, id: attr('id'), answer: attr('answer'), type: (attr('type') ?? 'expr') as AnswerType | 'self' }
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
