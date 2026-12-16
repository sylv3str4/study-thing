import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import Home from './Home'
import { allLessons, courses } from '../lib/content'
import { connectionPairs } from './ConnectionsPage'
import { ProgressContext, type ProgressValue, type Status } from '../lib/progress'

function renderHome(statuses = new Map<string, Status>(), user: ProgressValue['user'] = null) {
  const value: ProgressValue = { statuses, save: vi.fn(async () => {}), user }
  render(
    <MemoryRouter>
      <ProgressContext.Provider value={value}>
        <Home />
      </ProgressContext.Provider>
    </MemoryRouter>,
  )
}
const calc = courses.find((c) => c.id === 'calc1')!

test('logged out: each course offers to start at lesson 1', () => {
  renderHome()
  const card = screen.getByRole('article', { name: 'Calculus 1' })
  expect(within(card).getByRole('link', { name: /Start/ })).toHaveAttribute('href', `/calc1/${calc.lessons[0].slug}`)
})

test('logged in: continue goes to the first lesson not marked done, with progress shown', () => {
  renderHome(new Map([[`lesson:calc1/${calc.lessons[0].slug}`, 'done']]), { id: 'u' } as never)
  const card = screen.getByRole('article', { name: 'Calculus 1' })
  expect(within(card).getByRole('link', { name: /Continue/ })).toHaveAttribute('href', `/calc1/${calc.lessons[1].slug}`)
  expect(within(card).getByText(`1 / ${calc.lessons.length} lessons`, { exact: false })).toBeInTheDocument()
  expect(within(card).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
})

test('links to the connections map with the pair count', () => {
  renderHome()
  const n = connectionPairs(allLessons, 'calc1').length
  expect(n).toBeGreaterThan(0)
  expect(screen.getByRole('link', { name: new RegExp(`^${n} linked lesson pairs`) })).toHaveAttribute('href', '/connections')
})
