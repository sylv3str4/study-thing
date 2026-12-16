import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type Lesson = {
  course: string
  slug: string
  title: string
  order: number
  unit?: string
  week?: number
  problemIds: string[]
  /** "course/slug" targets of <Connection to=...> in this lesson. */
  connections: string[]
  /** target ("course/slug") -> why, the first sentence of this lesson's callout for it */
  connectionNotes: Record<string, string>
  /** Lesson body, fetched on first render: every lesson pre-renders its math, so bundling all of them made the app ~24 MB. */
  Component: LazyExoticComponent<ComponentType>
  load: () => Promise<LessonModule>
}
export type Course = { id: 'calc1' | 'linalg'; title: string; lessons: Lesson[] }

export function parseLessonPath(path: string): { course: string; slug: string } {
  const m = path.match(/content\/([^/]+)\/([^/]+)\.mdx$/)
  if (!m) throw new Error(`Bad lesson path: ${path}`)
  return { course: m[1], slug: m[2] }
}

/** The leading --- block of simple `key: value` lines (all our lessons use). Read from the raw text: importing the
 * compiled module for it would pull every lesson back into the main bundle. */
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

type Linkable = { course: string; slug: string; connections: string[] }
const key = (l: Linkable) => `${l.course}/${l.slug}`

/** Lessons this one points to, and lessons that point to it. */
export function linksFor<T extends Linkable>(lesson: T, all: T[]): { outgoing: T[]; incoming: T[] } {
  const byKey = new Map(all.map((l) => [key(l), l]))
  return {
    outgoing: lesson.connections.map((k) => byKey.get(k)).filter((l): l is T => !!l),
    incoming: all.filter((l) => l !== lesson && l.connections.includes(key(lesson))),
  }
}

type LessonModule = { default: ComponentType; frontmatter?: Record<string, unknown> }
const loaders = import.meta.glob<LessonModule>('/content/**/*.mdx')
const raws = import.meta.glob<string>('/content/**/*.mdx', { eager: true, query: '?raw', import: 'default' })

export const COURSE_TITLES: Record<string, string> = { calc1: 'Calculus 1', linalg: 'Linear Algebra' }

/** One result each course builds toward, set as its emblem on the home and course pages. */
export const COURSE_FORMULAS: Record<string, string> = {
  calc1: String.raw`\int_a^b f'(x)\,dx = f(b) - f(a)`,
  linalg: String.raw`A = U\Sigma V^{\top}`,
}

export const courses: Course[] = (Object.keys(COURSE_TITLES) as Course["id"][]).map((id) => ({
  id,
  title: COURSE_TITLES[id],
  lessons: Object.entries(raws)
    .map(([path, raw]): Lesson => {
      const { course, slug } = parseLessonPath(path)
      const fm = parseFrontmatter(raw)
      return {
        course,
        slug,
        title: String(fm.title ?? slug),
        order: Number(fm.order ?? 0),
        unit: fm.unit,
        week: fm.week == null ? undefined : Number(fm.week),
        problemIds: extractProblemIds(raw),
        connections: extractConnections(raw),
        connectionNotes: extractConnectionNotes(raw),
        Component: lazy(loaders[path]),
        load: loaders[path],
      }
    })
    .filter((l) => l.course === id)
    .sort((a, b) => a.order - b.order),
}))

export function getLesson(course: string, slug: string): Lesson | undefined {
  return courses.find((c) => c.id === course)?.lessons.find((l) => l.slug === slug)
}

export const allLessons = courses.flatMap((c) => c.lessons)

export function connectionCount<T extends Linkable>(lesson: T, all: T[]): number {
  const { outgoing, incoming } = linksFor(lesson, all)
  return new Set([...outgoing, ...incoming]).size
}
