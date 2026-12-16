import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import CoursePage from './CoursePage'
import { courses } from '../lib/content'
import { ProgressContext, type Status } from '../lib/progress'

test('course page numbers lessons and marks the ones you finished', () => {
  const linalg = courses.find((c) => c.id === 'linalg')!
  const done = linalg.lessons[1]
  render(
    <MemoryRouter initialEntries={['/linalg']}>
      <ProgressContext.Provider value={{ statuses: new Map<string, Status>([[`lesson:linalg/${done.slug}`, 'done']]), save: vi.fn(), user: null }}>
        <Routes>
          <Route path="/:course" element={<CoursePage />} />
        </Routes>
      </ProgressContext.Provider>
    </MemoryRouter>,
  )
  const row = screen.getByRole('link', { name: new RegExp(done.title) }).closest('li')!
  expect(within(row).getByText(String(done.order).padStart(2, '0'))).toBeInTheDocument()
  expect(within(row).getByLabelText('Done')).toBeInTheDocument()
  expect(screen.getAllByLabelText('Done')).toHaveLength(1)
  // each unit heading says how many lessons it holds
  expect(screen.getByRole('heading', { level: 2, name: /^Vectors/ })).toHaveTextContent(/5 lessons/)
})
