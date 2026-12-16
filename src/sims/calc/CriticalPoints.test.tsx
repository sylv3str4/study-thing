import { fireEvent, render, screen } from '@testing-library/react'
import CriticalPoints from './CriticalPoints'

test('lists extrema and inflections, and reads the sign at x', () => {
  render(<CriticalPoints fn="3x^4-4x^3-12x^2+5" />)
  expect(screen.getByText(/local max: \(0, 5\) · local min: \(-1, 0\), \(2, -27\) · inflection: \(-0\.549, 2\.321\), \(1\.215, -13\.358\)/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('x'), { target: { value: '1' } })
  expect(screen.getByText(/f is decreasing; f″ ≈ -12 so f is concave down/)).toBeInTheDocument()
})

test('default props and a function with no critical points', () => {
  render(<CriticalPoints fn="x" />)
  expect(screen.getByText(/local max: none · local min: none · inflection: none/)).toBeInTheDocument()
})

test('bad fn shows SimError', () => {
  render(<CriticalPoints fn="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
