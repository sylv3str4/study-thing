import { courses } from './content'
import {
  addResult, draw, formatClock, gradeExam, loadActiveExam, loadHistory, poolForExam, poolForUnits, secondsLeft, updateResult,
  type ActiveExam, type PoolItem, type PracticeResult,
} from './practice'

const calc1 = courses.find((c) => c.id === 'calc1')!
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

beforeEach(() => localStorage.clear())

test('draw returns every item once when asked for more than there are', () => {
  const got = draw([1, 2, 3], 10)
  expect([...got].sort()).toEqual([1, 2, 3])
})

test('draw returns n distinct items', () => {
  const got = draw([...Array(50).keys()], 10, seeded(7))
  expect(got).toHaveLength(10)
  expect(new Set(got).size).toBe(10)
})

test('the midterm pool stops at the midterm review lesson; the final pool is the whole course', () => {
  const mid = poolForExam(calc1, 'midterm')
  expect(mid.map((p) => p.id)).toContain('calc1-10-1')
  const late = new Set(calc1.lessons.filter((l) => l.order > 10).flatMap((l) => l.problemIds))
  expect(mid.some((p) => late.has(p.id))).toBe(false)
  expect(poolForExam(calc1, 'final')).toHaveLength(calc1.lessons.reduce((n, l) => n + l.problems.length, 0))
})

test('a unit pool holds only that unit', () => {
  const pool = poolForUnits(calc1, ['Functions'])
  expect(pool.length).toBeGreaterThan(0)
  expect(pool.every((p) => p.unit === 'Functions')).toBe(true)
})

test('clocks come from deadlines', () => {
  expect(secondsLeft(10_500, 0)).toBe(10)
  expect(secondsLeft(0, 5000)).toBe(0)
  expect(formatClock(125)).toBe('2:05')
  expect(formatClock(5400)).toBe('1:30:00')
})

test('corrupt storage reads as empty', () => {
  localStorage.setItem('study-exam-active', '{bad')
  localStorage.setItem('study-practice-history', '"x"')
  expect(loadActiveExam()).toBeNull()
  expect(loadHistory()).toEqual([])
})

test('history keeps the newest 50 and updates by id', () => {
  const r = (id: number): PracticeResult => ({ id, mode: 'timed', course: 'calc1', label: 'x', score: 0, total: 5, seconds: 1 })
  for (let i = 1; i <= 51; i++) addResult(r(i))
  const h = loadHistory()
  expect(h).toHaveLength(50)
  expect(h[0].id).toBe(51)
  updateResult(51, { score: 4 })
  expect(loadHistory()[0].score).toBe(4)
  expect(loadHistory()[1].score).toBe(0)
})

test('gradeExam checks typed answers and reads self marks', () => {
  const item = (id: string, type: PoolItem['type'], answer: string): PoolItem => ({ id, type, answer, course: 'calc1', slug: 's', lessonTitle: 'L' })
  const items = [item('a', 'number', '2*2'), item('b', 'number', '1'), item('c', 'self', ''), item('d', 'self', ''), item('e', 'number', '3')]
  const exam: ActiveExam = { course: 'calc1', scope: 'midterm', ids: items.map((i) => i.id), startedAt: 0, endsAt: 1, answers: { a: '4', e: '5' }, selfMarks: { d: true } }
  expect(gradeExam(items, exam)).toEqual({ a: 'correct', b: 'blank', c: 'unmarked', d: 'correct', e: 'wrong' })
})
