import type { AnswerType } from './checkAnswer'

/** Lesson metadata read from raw MDX text. Pure (no imports), so vite.config.ts can run it at build time and the
 * app ships only this metadata, not every lesson's full source. */

/** The leading --- block of simple `key: value` lines (all our lessons use). */
export function parseFrontmatter(raw: string): Record<string, string> {
  const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]
  if (!block) return {}
  return Object.fromEntries(
    block.split(/\r?\n/).flatMap((line) => {
      const m = line.match(/^(\w+):\s*(.*)$/)
      return m ? [[m[1], m[2].replace(/^(["'])(.*)\1$/, '$2')]] : []
    }),
  )
}

export function extractProblemIds(raw: string): string[] {
  return [...raw.matchAll(/<Problem\b[^>]*?\bid="([^"]+)"/g)].map((m) => m[1])
}

export type ProblemMeta = { id: string; type: AnswerType | 'self'; answer: string }

/** Each <Problem>'s id, type and answer, with the same defaults as the component (type expr, answer empty). */
export function extractProblems(raw: string): ProblemMeta[] {
  return [...raw.matchAll(/<Problem\b[^>]*>/g)].map(([tag]) => {
    const attr = (name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
    return { id: attr('id') ?? '', type: (attr('type') ?? 'expr') as ProblemMeta['type'], answer: attr('answer') ?? '' }
  })
}

/** Just the lesson's <Problem>…</Problem> blocks, as MDX. Every block is self-contained (only <Problem> and <Solution>,
 * no imports), so practice pages can load a lesson's problems without its prose. */
export function extractProblemBlocks(raw: string): string {
  return [...raw.matchAll(/<Problem\b[\s\S]*?<\/Problem>/g)].map((m) => m[0]).join('\n\n')
}

export function extractConnections(raw: string): string[] {
  return [...new Set([...raw.matchAll(/<Connection\b[^>]*?\bto="([^"]+)"/g)].map((m) => m[1]))]
}

/** Leading sentences of a callout, at least `min` characters (a short first sentence is usually just the setup).
 * A sentence ends at a period outside $…$ followed by a capital letter, an opening bracket, or the end. */
function leadSentences(text: string, min = 100): string {
  let inMath = false
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '$') inMath = !inMath
    else if (text[i] === '.' && !inMath && i + 1 >= min && /^\s*($|[A-Z(])/.test(text.slice(i + 1))) return text.slice(0, i + 1)
  }
  return text
}

/** Connection target -> the opening of this lesson's callout for it (see leadSentences), markdown emphasis removed. */
export function extractConnectionNotes(raw: string): Record<string, string> {
  return Object.fromEntries(
    [...raw.matchAll(/<Connection\b[^>]*?\bto="([^"]+)"[^>]*>([\s\S]*?)<\/Connection>/g)].map((m) => [
      m[1],
      leadSentences(m[2].replace(/\*\*?([^*]+)\*\*?/g, '$1').replace(/\s+/g, ' ').trim()),
    ]),
  )
}

export type LessonMeta = {
  title?: string
  order?: string
  unit?: string
  week?: string
  problemIds: string[]
  problems: ProblemMeta[]
  connections: string[]
  connectionNotes: Record<string, string>
}

export function lessonMeta(raw: string): LessonMeta {
  const { title, order, unit, week } = parseFrontmatter(raw)
  return { title, order, unit, week, problemIds: extractProblemIds(raw), problems: extractProblems(raw), connections: extractConnections(raw), connectionNotes: extractConnectionNotes(raw) }
}
