import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import LessonPage from './LessonPage'
import { getLesson } from '../lib/content'
import { ProgressContext, type Status } from '../lib/progress'

test('lesson page says how many of its problems are solved, at the top and by Mark done', async () => {
  const lesson = getLesson('linalg', '02-vectors')!
  const n = lesson.problemIds.length
  const statuses = new Map<string, Status>([[lesson.problemIds[0], 'correct'], [lesson.problemIds[1], 'attempted']])
  render(
    <MemoryRouter initialEntries={['/linalg/02-vectors']}>
      <ProgressContext.Provider value={{ statuses, save: vi.fn(), user: null }}>
        <Routes>
          <Route path="/:course/:slug" element={<LessonPage />} />
        </Routes>
      </ProgressContext.Provider>
    </MemoryRouter>,
  )
  expect(screen.getByText(`${n} problems · 1 solved`)).toBeInTheDocument()
  await screen.findByRole('button', { name: 'Mark lesson done' })
  expect(screen.getAllByText(`${n} problems · 1 solved`)).toHaveLength(2)
})
