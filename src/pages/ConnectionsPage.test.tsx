import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ConnectionsTable, connectionPairs } from './ConnectionsPage'

const lessons: { course: string; slug: string; title: string; unit: string; connections: string[]; connectionNotes: Record<string, string> }[] = [
  { course: 'calc1', slug: '01-a', title: 'Functions', unit: 'Functions', connections: ['linalg/06-m'], connectionNotes: { 'linalg/06-m': 'A function is a matrix in 1-D.' } },
  { course: 'linalg', slug: '06-m', title: 'Matrices', unit: 'Matrices', connections: ['calc1/01-a', 'calc1/02-b'], connectionNotes: { 'calc1/02-b': 'Inverse matrices undo maps.' } },
  { course: 'calc1', slug: '02-b', title: 'Inverses', unit: 'Functions', connections: [] , connectionNotes: {} },
  { course: 'linalg', slug: '02-v', title: 'Vectors', unit: 'Vectors', connections: [] , connectionNotes: {} },
]

test('connectionPairs merges both directions and only keeps cross-course pairs', () => {
  const pairs = connectionPairs(lessons, 'calc1')
  expect(pairs.map(([a, b]) => `${a.slug}-${b.slug}`)).toEqual(['01-a-06-m', '02-b-06-m'])
})

test('ConnectionsTable groups by unit and Calculus lesson, links both, and says why', () => {
  render(<MemoryRouter><ConnectionsTable lessons={lessons} /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Functions', level: 2 })).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'Matrices' })).toHaveLength(2)
  expect(screen.getByRole('link', { name: 'Inverses' })).toHaveAttribute('href', '/calc1/02-b')
  // each Calculus lesson appears once, as a heading over its links
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Functions', 'Inverses'])
  // the why comes from the Calculus-side callout, or the other side's when only it has one
  expect(screen.getByText('A function is a matrix in 1-D.')).toBeInTheDocument()
  expect(screen.getByText('Inverse matrices undo maps.')).toBeInTheDocument()
})

test('ConnectionsTable with no pairs says so', () => {
  render(<MemoryRouter><ConnectionsTable lessons={[]} /></MemoryRouter>)
  expect(screen.getByText(/No connections yet/)).toBeInTheDocument()
})
