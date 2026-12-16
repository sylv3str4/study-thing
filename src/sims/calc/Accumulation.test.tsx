import { fireEvent, render, screen } from '@testing-library/react'
import Accumulation from './Accumulation'

test('g′ = f at the default x', () => {
  render(<Accumulation />)
  expect(screen.getByText(/g\(2\) = 2\.6667 · slope of g there ≈ 4 · f\(2\) = 4/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('x'), { target: { value: '3' } })
  expect(screen.getByText(/g\(3\) = 9 · slope of g there ≈ 9 · f\(3\) = 9/)).toBeInTheDocument()
})

test('tail mode: ∫₁ᵗ x^-2 approaches 1', () => {
  render(<Accumulation fn="x^-2" a={1} tail />)
  expect(screen.getByText(/to t = 10 of f = 0\.9$/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('t'), { target: { value: '4' } })
  expect(screen.getByText(/to t = 10000 of f = 0\.9999$/)).toBeInTheDocument()
})

test('undefined integrand reads as undefined, bad fn shows SimError', () => {
  const { unmount } = render(<Accumulation fn="sqrt(x)" a={-3} tail />)
  expect(screen.getByText(/of f = undefined/)).toBeInTheDocument()
  unmount()
  render(<Accumulation fn="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
