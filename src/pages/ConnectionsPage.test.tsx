import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ConnectionsTable, connectionPairs } from './ConnectionsPage'

const lessons = [
  { course: 'calc1', slug: '01-a', title: 'Functions', unit: 'Functions', connections: ['linalg/06-m'] },
  { course: 'linalg', slug: '06-m', title: 'Matrices', unit: 'Matrices', connections: ['calc1/01-a', 'calc1/02-b'] },
  { course: 'calc1', slug: '02-b', title: 'Inverses', unit: 'Functions', connections: [] },
  { course: 'linalg', slug: '02-v', title: 'Vectors', unit: 'Vectors', connections: [] },
]

test('connectionPairs merges both directions and only keeps cross-course pairs', () => {
  const pairs = connectionPairs(lessons, 'calc1')
  expect(pairs.map(([a, b]) => `${a.slug}-${b.slug}`)).toEqual(['01-a-06-m', '02-b-06-m'])
})

test('ConnectionsTable groups by unit and links both lessons', () => {
  render(<MemoryRouter><ConnectionsTable lessons={lessons} /></MemoryRouter>)
  expect(screen.getByRole('heading', { name: 'Functions' })).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'Matrices' })).toHaveLength(2)
  expect(screen.getByRole('link', { name: 'Inverses' })).toHaveAttribute('href', '/calc1/02-b')
})

test('ConnectionsTable with no pairs says so', () => {
  render(<MemoryRouter><ConnectionsTable lessons={[]} /></MemoryRouter>)
  expect(screen.getByText(/No connections yet/)).toBeInTheDocument()
})
