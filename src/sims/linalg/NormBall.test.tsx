import { fireEvent, render, screen } from '@testing-library/react'
import NormBall from './NormBall'

test('NormBall vector mode: norms of the point, p slider and ∞ toggle', () => {
  render(<NormBall />)
  expect(screen.getByText(/‖x‖₁ = 2, ‖x‖₂ = 1.4142, ‖x‖∞ = 1/)).toBeInTheDocument()
  expect(screen.getByText(/p = 2: ‖x‖ₚ = 1.4142/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('p'), { target: { value: '1' } })
  expect(screen.getByText(/p = 1: ‖x‖ₚ = 2/)).toBeInTheDocument()
  fireEvent.click(screen.getByText(/p = ∞ \(off\)/))
  expect(screen.getByText(/p = ∞: ‖x‖ₚ = 1/)).toBeInTheDocument()
})

test('NormBall matrix mode: sampled max stretch matches closed form', () => {
  render(<NormBall mode="matrix" matrix={[[1, -2], [3, 4]]} />)
  fireEvent.click(screen.getByText('p = 1'))
  expect(screen.getByText(/sampled max ‖Ax‖ₚ = 6 /)).toBeInTheDocument()
  expect(screen.getByText(/closed form ‖A‖ₚ = 6 \(max abs column sum\)/)).toBeInTheDocument()
  fireEvent.click(screen.getByText('p = ∞'))
  expect(screen.getByText(/closed form ‖A‖ₚ = 7 \(max abs row sum\)/)).toBeInTheDocument()
})

test('NormBall degenerate: zero matrix and bad matrix', () => {
  const { unmount } = render(<NormBall mode="matrix" matrix={[[0, 0], [0, 0]]} />)
  expect(screen.getByText(/closed form ‖A‖ₚ = 0 \(σ₁\)/)).toBeInTheDocument()
  expect(screen.getByText(/collapses to the origin/)).toBeInTheDocument()
  unmount()
  render(<NormBall mode="matrix" matrix={[[1, 2, 3]]} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/2×2/)
})
