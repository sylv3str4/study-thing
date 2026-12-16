import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import LoadError from './LoadError'

test('a lesson that fails to load shows a message and a reload button instead of a blank page', () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
  const Boom = () => {
    throw new Error('Failed to fetch dynamically imported module')
  }
  render(<LoadError><Boom /></LoadError>)
  expect(screen.getByRole('alert')).toHaveTextContent(/couldn.t load this lesson/i)
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
  quiet.mockRestore()
})
