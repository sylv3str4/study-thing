import { render, screen } from '@testing-library/react'
import SpanBasis from './SpanBasis'

test('SpanBasis defaults: independent, whole plane', () => {
  render(<SpanBasis />)
  expect(screen.getByText('independent')).toBeInTheDocument()
  expect(screen.getByText(/span = ℝ²/)).toBeInTheDocument()
})

test('SpanBasis coords mode solves by Cramer', () => {
  render(<SpanBasis v1={[1, 1]} v2={[1, -1]} mode="coords" />)
  expect(screen.getByText(/p = \[3, 3\]: coordinates \[c₁, c₂\] = \[3, 0\]/)).toBeInTheDocument()
})

test('SpanBasis degenerate: dependent, zero vectors, bad props', () => {
  const r1 = render(<SpanBasis v1={[1, 2]} v2={[2, 4]} mode="coords" />)
  expect(screen.getByText('dependent')).toBeInTheDocument()
  expect(screen.getByText(/not a basis/)).toBeInTheDocument()
  r1.unmount()
  const r2 = render(<SpanBasis v1={[0, 0]} v2={[0, 0]} />)
  expect(screen.getByText(/span = \{0\}/)).toBeInTheDocument()
  r2.unmount()
  render(<SpanBasis v1={[1]} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/list of 2 numbers/)
})
