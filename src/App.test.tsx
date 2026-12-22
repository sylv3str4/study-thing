import { vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

test('lesson renders inline and display LaTeX', async () => {
  const { container } = at('/calc1/04-limits')
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  await screen.findAllByRole('button', { name: 'Show solution' }, { timeout: 5000 })
  expect(container.querySelectorAll('.katex').length).toBeGreaterThanOrEqual(2)
  expect(container.querySelector('.katex-display')).not.toBeNull()
})

test('course page groups lessons by unit with week badge', () => {
  at('/linalg')
  expect(screen.getByRole('heading', { name: /^Vectors \d+ lessons$/, level: 2 })).toBeInTheDocument()
  expect(screen.getAllByText('Week 1').length).toBeGreaterThan(0)
})

test('unknown route shows not found', () => {
  at('/nope/nothing')
  expect(screen.getByText('Not found')).toBeInTheDocument()
})

test('lesson problems reveal solutions with typeset math', async () => {
  const { fireEvent } = await import('@testing-library/react')
  const { container } = at('/calc1/04-limits')
  await screen.findAllByRole('button', { name: 'Show solution' })
  const before = container.querySelectorAll('.solution .katex').length
  fireEvent.click(screen.getAllByRole('button', { name: 'Show solution' })[0])
  expect(before).toBe(0)
  expect(container.querySelectorAll('.solution .katex').length).toBeGreaterThan(0)
})

test('connections page is routed', async () => {
  at('/connections')
  expect(await screen.findByRole('heading', { name: 'Connections between courses', level: 1 })).toBeInTheDocument()
})

test('dictionary page is routed, titled and linked from the top bar', async () => {
  at('/dictionary')
  expect(await screen.findByRole('heading', { name: 'English–Vietnamese dictionary', level: 1 })).toBeInTheDocument()
  expect(document.title).toBe('Dictionary · Study')
  expect(screen.getByRole('link', { name: 'Dictionary' })).toHaveAttribute('href', '/dictionary')
})

test('navigating to another page scrolls to the top', async () => {
  const { fireEvent } = await import('@testing-library/react')
  // Newer browsers return a Promise from scrollTo; React crashes if an effect returns it.
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation((() => Promise.resolve()) as never)
  at('/calc1')
  scrollTo.mockClear()
  fireEvent.click(screen.getAllByRole('link', { name: /Limits/ })[0])
  expect(scrollTo).toHaveBeenCalledWith(0, 0)
  scrollTo.mockRestore()
})

test('lesson page shows its title immediately while the body loads, in the same heading', async () => {
  // a lesson no other test here opens, so its module is not cached yet
  const { container } = at('/linalg/02-vectors')
  const h1 = screen.getByRole('heading', { level: 1 })
  expect(container.querySelectorAll('article p')).toHaveLength(0)
  expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeInTheDocument()
  await waitFor(() => expect(container.querySelectorAll('article p').length).toBeGreaterThan(0), { timeout: 5000 })
  expect(screen.queryByRole('progressbar')).toBeNull()
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(h1.textContent)
})

test('Back returns to where you were scrolled; new pages open at the top', async () => {
  const { fireEvent, act } = await import('@testing-library/react')
  const { useNavigate } = await import('react-router-dom')
  let y = 0
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y })
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(((_x: number, top: number) => {
    y = top
    return Promise.resolve()
  }) as never)
  let nav!: ReturnType<typeof useNavigate>
  const Grab = () => {
    nav = useNavigate()
    return null
  }
  render(<MemoryRouter initialEntries={['/calc1']}><App /><Grab /></MemoryRouter>)
  y = 600
  fireEvent.scroll(window)
  fireEvent.click(screen.getAllByRole('link', { name: /Limits/ })[0])
  expect(scrollTo).toHaveBeenLastCalledWith(0, 0)
  await act(async () => nav(-1))
  await waitFor(() => expect(scrollTo).toHaveBeenLastCalledWith(0, 600))
  scrollTo.mockRestore()
})

test('the tab title names the page, so tabs, history and bookmarks are tellable apart', () => {
  at('/linalg/02-vectors')
  expect(document.title).toBe('Vectors · Linear Algebra')
})

test('tab titles for course, connections and home', () => {
  const { unmount } = at('/calc1')
  expect(document.title).toBe('Calculus 1 · Study')
  unmount()
  at('/connections')
  expect(document.title).toBe('Connections · Study')
})

test('first visit to / goes to the welcome tour once, then home', async () => {
  localStorage.clear()
  const first = at('/')
  expect(await screen.findByRole('heading', { name: 'Math you can move.', level: 1 })).toBeInTheDocument()
  expect(screen.getByRole('article', { name: 'Calculus 1' })).toBeInTheDocument()
  expect(screen.getByRole('article', { name: 'Linear Algebra' })).toBeInTheDocument()
  first.unmount()
  at('/')
  expect(screen.getByRole('heading', { name: 'Courses', level: 1 })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'New here? See how it works' })).toHaveAttribute('href', '/welcome')
})

test('a lesson shows an outline of its sections with a dot per problem, and J/K move between problems', async () => {
  at('/calc1/04-limits')
  const outline = await screen.findByRole('navigation', { name: 'Lesson outline' }, { timeout: 5000 })
  const { within, fireEvent } = await import('@testing-library/react')
  expect(within(outline).getAllByRole('button', { name: /^Problem \d+/ }).length).toBeGreaterThan(0)
  const problems = document.querySelectorAll<HTMLElement>('.problem')
  problems[0].focus()
  fireEvent.keyDown(problems[0], { key: 'j' })
  expect(document.activeElement).toBe(problems[1])
  fireEvent.keyDown(problems[1], { key: 'k' })
  expect(document.activeElement).toBe(problems[0])
})
