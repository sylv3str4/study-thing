import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import DictionaryPage from './DictionaryPage'

const Where = () => <span data-testid="url">{useLocation().search}</span>
const at = (path = '/dictionary') => render(<MemoryRouter initialEntries={[path]}><DictionaryPage /><Where /></MemoryRouter>)
const shown = () => screen.queryAllByRole('term').map((t) => t.textContent)

test('lists every term under its letter, with the Vietnamese marked as Vietnamese and a link to the lesson', () => {
  at()
  expect(screen.getByRole('heading', { name: 'E', level: 2 })).toBeInTheDocument()
  expect(shown()).toContain('eigenvalue')
  expect(screen.getByText('giá trị riêng, trị riêng')).toHaveAttribute('lang', 'vi')
  expect(screen.getAllByRole('link', { name: 'Symmetric matrices and their eigenvalues' })[0]).toHaveAttribute('href', '/linalg/20-symmetric-eigen')
})

test('typing filters the list and keeps the search in the URL', () => {
  at()
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search terms' }), { target: { value: 'dinh thuc' } })
  expect(shown()).toEqual(['determinant'])
  expect(screen.getByRole('status')).toHaveTextContent(/^1 term$/)
  expect(screen.getByTestId('url')).toHaveTextContent('?q=dinh+thuc')
  expect(screen.queryByRole('heading', { level: 2 })).toBeNull()
})

test('opens on the search and course in the URL, so Back returns to the same results', () => {
  at('/dictionary?q=range&course=linalg')
  expect(screen.getByRole('searchbox')).toHaveValue('range')
  expect(screen.getByRole('button', { name: 'Linear Algebra' })).toHaveAttribute('aria-pressed', 'true')
  expect(shown()[0]).toBe('range')
  expect(screen.getByText('không gian ảnh')).toBeInTheDocument()
  expect(screen.queryByText('tập giá trị')).toBeNull()
})

test('no match says what to try next', () => {
  at('/dictionary?q=zzz')
  expect(screen.getByRole('status')).toHaveTextContent('No terms match.')
  expect(shown()).toEqual([])
})
