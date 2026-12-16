import type { ComponentType } from 'react'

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
  Component: ComponentType
}
export type Course = { id: 'calc1' | 'linalg'; title: string; lessons: Lesson[] }

export function parseLessonPath(path: string): { course: string; slug: string } {
  const m = path.match(/content\/([^/]+)\/([^/]+)\.mdx$/)
  if (!m) throw new Error(`Bad lesson path: ${path}`)
  return { course: m[1], slug: m[2] }
}

export function extractProblemIds(raw: string): string[] {
  return [...raw.matchAll(/<Problem\b[^>]*?\bid="([^"]+)"/g)].map((m) => m[1])
}

export function extractConnections(raw: string): string[] {
  return [...new Set([...raw.matchAll(/<Connection\b[^>]*?\bto="([^"]+)"/g)].map((m) => m[1]))]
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
const modules = import.meta.glob<LessonModule>('/content/**/*.mdx', { eager: true })
const raws = import.meta.glob<string>('/content/**/*.mdx', { eager: true, query: '?raw', import: 'default' })

export const COURSE_TITLES: Record<string, string> = { calc1: 'Calculus 1', linalg: 'Linear Algebra' }

export const courses: Course[] = (Object.keys(COURSE_TITLES) as Course["id"][]).map((id) => ({
  id,
  title: COURSE_TITLES[id],
  lessons: Object.entries(modules)
    .map(([path, mod]): Lesson => {
      const { course, slug } = parseLessonPath(path)
      const fm = mod.frontmatter ?? {}
      return {
        course,
        slug,
        title: String(fm.title ?? slug),
        order: Number(fm.order ?? 0),
        unit: fm.unit as string | undefined,
        week: fm.week as number | undefined,
        problemIds: extractProblemIds(raws[path] ?? ''),
        connections: extractConnections(raws[path] ?? ''),
        Component: mod.default,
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
