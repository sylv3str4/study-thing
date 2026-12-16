import { fireEvent, render, screen } from '@testing-library/react'
import LinearSystem2D from './LinearSystem2D'

test('LinearSystem2D rows: unique, then none and infinite', () => {
  const { unmount } = render(<LinearSystem2D />)
  expect(screen.getByText('unique solution x = [1, 3]')).toBeInTheDocument()
  unmount()
  render(<LinearSystem2D A={[[1, 2], [2, 4]]} y={[3, 6]} />)
  expect(screen.getByText(/infinitely many \(same line\)/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('y₂'), { target: { value: '7' } })
  expect(screen.getByText(/no solution \(parallel\)/)).toBeInTheDocument()
})

test('LinearSystem2D columns: residual and exact solution', () => {
  const { unmount } = render(<LinearSystem2D mode="columns" />)
  expect(screen.getByText(/exact solution x = \[1, 3\]/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('x₂'), { target: { value: '3' } })
  expect(screen.getByText(/residual ‖Ax − y‖ = 0\b/)).toBeInTheDocument()
  unmount()
  render(<LinearSystem2D mode="columns" A={[[1, 2], [2, 4]]} y={[3, 7]} />)
  expect(screen.getByText(/no exact solution/)).toBeInTheDocument()
})

test('LinearSystem2D rejects bad props', () => {
  render(<LinearSystem2D A={[[1, 2, 3]]} />)
  expect(screen.getByRole('alert')).toBeInTheDocument()
})
