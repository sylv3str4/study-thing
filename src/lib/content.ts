import { createElement, lazy, type ComponentType, type LazyExoticComponent } from 'react'
import { MDXProvider } from '@mdx-js/react'
import type { LessonMeta, ProblemMeta } from './lessonMeta'

export type { ProblemMeta } from './lessonMeta'
export { parseFrontmatter, extractProblemIds, extractProblems, extractConnections, extractConnectionNotes } from './lessonMeta'

export type Lesson = {
  course: string
  slug: string
  title: string
  order: number
  unit?: string
  week?: number
  problemIds: string[]
  /** id, answer type and answer of each problem, for practice pools and exam grading */
  problems: ProblemMeta[]
  /** The lesson's problems alone, compiled from its <Problem> blocks (no prose, no sims) */
  loadProblems: () => Promise<{ default: ComponentType }>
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
// ?meta is answered by the lesson-meta plugin in vite.config.ts: titles, problem ids and links, not the lesson text.
// ?problems (lesson-problems plugin): only the lesson's <Problem> blocks, for the practice pages.
const problemLoaders = import.meta.glob<LessonModule>('/content/**/*.mdx', { query: '?problems' })
const metas = import.meta.glob<LessonMeta>('/content/**/*.mdx', { eager: true, query: '?meta', import: 'default' })

/** A lesson body plus the sims and problems it uses, fetched together on first render. The components (mathjs, mafs)
 * stay out of the main bundle, so the lesson title and course lists paint before they arrive. */
async function withComponents(load: () => Promise<LessonModule>): Promise<{ default: ComponentType }> {
  const [{ default: Body }, { mdxComponents }] = await Promise.all([load(), import('../components/mdxComponents')])
  return { default: () => createElement(MDXProvider, { components: mdxComponents }, createElement(Body)) }
}

export const COURSE_TITLES: Record<string, string> = { calc1: 'Calculus 1', linalg: 'Linear Algebra' }

/** One result each course builds toward, set as its emblem on the home and course pages. */
export const COURSE_FORMULAS: Record<string, string> = {
  calc1: String.raw`\int_a^b f'(x)\,dx = f(b) - f(a)`,
  linalg: String.raw`A = U\Sigma V^{\top}`,
}

export const courses: Course[] = (Object.keys(COURSE_TITLES) as Course["id"][]).map((id) => ({
  id,
  title: COURSE_TITLES[id],
  lessons: Object.entries(metas)
    .map(([path, m]): Lesson => {
      const { course, slug } = parseLessonPath(path)
      return {
        course,
        slug,
        title: String(m.title ?? slug),
        order: Number(m.order ?? 0),
        unit: m.unit,
        week: m.week == null ? undefined : Number(m.week),
        problemIds: m.problemIds,
        problems: m.problems,
        loadProblems: problemLoaders[path],
        connections: m.connections,
        connectionNotes: m.connectionNotes,
        Component: lazy(() => withComponents(loaders[path])),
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
