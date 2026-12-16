import type { ComponentType } from 'react'

export type Lesson = {
  course: string
  slug: string
  title: string
  order: number
  unit?: string
  week?: number
  problemIds: string[]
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

type LessonModule = { default: ComponentType; frontmatter?: Record<string, unknown> }
const modules = import.meta.glob<LessonModule>('/content/**/*.mdx', { eager: true })
const raws = import.meta.glob<string>('/content/**/*.mdx', { eager: true, query: '?raw', import: 'default' })

const COURSE_TITLES = { calc1: 'Calculus 1', linalg: 'Linear Algebra' } as const

export const courses: Course[] = (Object.keys(COURSE_TITLES) as Course['id'][]).map((id) => ({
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
        Component: mod.default,
      }
    })
    .filter((l) => l.course === id)
    .sort((a, b) => a.order - b.order),
}))

export function getLesson(course: string, slug: string): Lesson | undefined {
  return courses.find((c) => c.id === course)?.lessons.find((l) => l.slug === slug)
}
