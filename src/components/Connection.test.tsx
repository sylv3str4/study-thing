import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Connection, { ConnectionsPanel } from './Connection'

const lessons = [
  { course: 'calc1', slug: '01-a', title: 'Limits', connections: ['linalg/02-b'] },
  { course: 'linalg', slug: '02-b', title: 'Vectors', connections: [] },
  { course: 'linalg', slug: '03-c', title: 'Linear functions', connections: ['calc1/01-a'] },
]

test('Connection renders a labelled link to the other lesson', () => {
  render(<MemoryRouter><Connection to="linalg/02-b" lessons={lessons}>Why it matters</Connection></MemoryRouter>)
  const link = screen.getByRole('link', { name: /Linear Algebra · Vectors/ })
  expect(link).toHaveAttribute('href', '/linalg/02-b')
  expect(screen.getByText('Why it matters')).toBeInTheDocument()
})

test('Connection to a missing lesson says so instead of linking', () => {
  render(<MemoryRouter><Connection to="linalg/99-x" lessons={lessons}>n</Connection></MemoryRouter>)
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.getByText(/coming soon/)).toBeInTheDocument()
})

test('ConnectionsPanel lists outgoing and incoming links', () => {
  render(<MemoryRouter><ConnectionsPanel lesson={lessons[0]} lessons={lessons} /></MemoryRouter>)
  expect(screen.getByRole('link', { name: /Linear Algebra · Vectors/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Linear Algebra · Linear functions/ })).toBeInTheDocument()
})

test('ConnectionsPanel renders nothing without links', () => {
  const { container } = render(<MemoryRouter><ConnectionsPanel lesson={{ course: 'x', slug: 'y', title: 't', connections: [] }} lessons={[]} /></MemoryRouter>)
  expect(container).toBeEmptyDOMElement()
})
