import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

const at = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

test('lesson renders inline and display LaTeX', () => {
  const { container } = at('/calc1/01-limits')
  expect(screen.getByRole('heading', { name: 'Limits' })).toBeInTheDocument()
  expect(container.querySelectorAll('.katex').length).toBeGreaterThanOrEqual(2)
  expect(container.querySelector('.katex-display')).not.toBeNull()
})

test('course page groups lessons by unit with week badge', () => {
  at('/linalg')
  expect(screen.getByRole('heading', { name: 'Vectors', level: 2 })).toBeInTheDocument()
  expect(screen.getByText('Week 1')).toBeInTheDocument()
})

test('unknown route shows not found', () => {
  at('/nope/nothing')
  expect(screen.getByText('Not found')).toBeInTheDocument()
})
