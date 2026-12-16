import { createContext, useContext } from 'react'

export type Status = 'attempted' | 'correct' | 'done'
export type ProgressValue = {
  statuses: Map<string, Status>
  save: (itemId: string, status: Status) => Promise<void>
  user: { email?: string } | null
}

export const ProgressContext = createContext<ProgressValue>({ statuses: new Map(), save: async () => {}, user: null })
export const useProgressContext = () => useContext(ProgressContext)

const RANK: Record<Status, number> = { attempted: 0, correct: 1, done: 1 }

/** A wrong attempt never downgrades a solved problem or a finished lesson. */
export function nextStatus(prev: Status | undefined, next: Status): Status {
  return prev && RANK[prev] > RANK[next] ? prev : next
}

export function summarize(statuses: Map<string, Status>, course: { id: string; lessons: { slug: string; problemIds: string[] }[] }) {
  const ids = course.lessons.flatMap((l) => l.problemIds)
  return {
    problemsCorrect: ids.filter((id) => statuses.get(id) === 'correct').length,
    problemsTotal: ids.length,
    lessonsDone: course.lessons.filter((l) => statuses.get(`lesson:${course.id}/${l.slug}`) === 'done').length,
    lessonsTotal: course.lessons.length,
  }
}
