import { checkAnswer } from './checkAnswer'
import type { Course, ProblemMeta } from './content'

export const TIMED_COUNTS = [5, 10, 20]
export const TIMED_SECONDS = 180
export const EXAM_QUESTIONS = 10
export const EXAM_SECONDS = 5400
export const EXAM_WARN_SECONDS = 300

export type PoolItem = ProblemMeta & { course: string; slug: string; lessonTitle: string; unit?: string }
export type ExamScope = 'midterm' | 'final'

const itemsOf = (lessons: Course['lessons']): PoolItem[] =>
  lessons.flatMap((l) => l.problems.map((p) => ({ ...p, course: l.course, slug: l.slug, lessonTitle: l.title, unit: l.unit })))

/** The course's units, in lesson order. */
export function unitsOf(course: Course): string[] {
  return [...new Set(course.lessons.flatMap((l) => (l.unit ? [l.unit] : [])))]
}

export function poolForUnits(course: Course, units: string[]): PoolItem[] {
  return itemsOf(course.lessons.filter((l) => l.unit != null && units.includes(l.unit)))
}

/** Midterm: every lesson up to and including the course's midterm review. Final: the whole course. */
export function poolForExam(course: Course, scope: ExamScope): PoolItem[] {
  if (scope === 'final') return itemsOf(course.lessons)
  const cut = course.lessons.find((l) => l.slug.includes('midterm-review'))?.order ?? Infinity
  return itemsOf(course.lessons.filter((l) => l.order <= cut))
}

/** n distinct items in random order (Fisher–Yates), or all of them when there are fewer. */
export function draw<T>(items: T[], n: number, rand: () => number = Math.random): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, Math.min(n, a.length))
}

/** Clocks are read from a deadline, never counted in ticks, so a throttled background tab stays right. */
export function secondsLeft(endsAt: number, now: number): number {
  return Math.max(0, Math.floor((endsAt - now) / 1000))
}

export function formatClock(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export type ActiveExam = {
  course: string
  scope: ExamScope
  ids: string[]
  startedAt: number
  endsAt: number
  answers: Record<string, string>
  selfMarks: Record<string, boolean>
  submittedAt?: number
  resultId?: number
}

export type PracticeResult = { id: number; mode: 'timed' | 'exam'; course: string; label: string; score: number; total: number; seconds: number }

const EXAM_KEY = 'study-exam-active'
const HISTORY_KEY = 'study-practice-history'
const HISTORY_MAX = 50

// Blocked storage (private mode) or hand-edited JSON reads as nothing saved; failed writes are dropped.
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked */
  }
}

export function loadActiveExam(): ActiveExam | null {
  const e = read(EXAM_KEY) as ActiveExam | null
  return e && Array.isArray(e.ids) && typeof e.endsAt === 'number' ? { ...e, answers: e.answers ?? {}, selfMarks: e.selfMarks ?? {} } : null
}
export const saveActiveExam = (e: ActiveExam) => write(EXAM_KEY, e)
export const clearActiveExam = () => write(EXAM_KEY, null)

export function loadHistory(): PracticeResult[] {
  const h = read(HISTORY_KEY)
  return Array.isArray(h) ? (h as PracticeResult[]) : []
}
export function addResult(r: PracticeResult) {
  write(HISTORY_KEY, [r, ...loadHistory()].slice(0, HISTORY_MAX))
}
export function updateResult(id: number, patch: Partial<PracticeResult>) {
  write(HISTORY_KEY, loadHistory().map((r) => (r.id === id ? { ...r, ...patch } : r)))
}

export type Grade = 'correct' | 'wrong' | 'blank' | 'unmarked'

export function gradeExam(items: PoolItem[], e: ActiveExam): Record<string, Grade> {
  return Object.fromEntries(
    items.map((p): [string, Grade] => {
      if (p.type === 'self') return [p.id, p.id in e.selfMarks ? (e.selfMarks[p.id] ? 'correct' : 'wrong') : 'unmarked']
      const typed = (e.answers[p.id] ?? '').trim()
      if (!typed) return [p.id, 'blank']
      return [p.id, checkAnswer(typed, p.answer, p.type).ok ? 'correct' : 'wrong']
    }),
  )
}
