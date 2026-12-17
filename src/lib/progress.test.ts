import { makeClient } from './supabase'
import { nextStatus, summarize } from './progress'
import type { Course } from './content'

test('makeClient is null without config', async () => {
  expect(await makeClient(undefined, 'k')).toBeNull()
  expect(await makeClient('https://x.supabase.co', undefined)).toBeNull()
  expect(await makeClient('', '')).toBeNull()
})

test('nextStatus never downgrades', () => {
  expect(nextStatus('correct', 'attempted')).toBe('correct')
  expect(nextStatus('done', 'attempted')).toBe('done')
  expect(nextStatus(undefined, 'attempted')).toBe('attempted')
  expect(nextStatus('attempted', 'correct')).toBe('correct')
})

test('summarize counts problems and lessons', () => {
  const course = {
    id: 'calc1',
    title: 'Calculus 1',
    lessons: [
      { course: 'calc1', slug: '01-a', problemIds: ['p1', 'p2'] },
      { course: 'calc1', slug: '02-b', problemIds: ['p3'] },
    ],
  } as Course
  expect(summarize(new Map([['p1', 'correct'], ['p2', 'attempted'], ['lesson:calc1/01-a', 'done']]), course)).toEqual({
    problemsCorrect: 1,
    problemsTotal: 3,
    lessonsDone: 1,
    lessonsTotal: 2,
  })
})
