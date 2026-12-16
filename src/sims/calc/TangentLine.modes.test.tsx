import { fireEvent, render, screen } from '@testing-library/react'
import TangentLine from './TangentLine'

test('trace mode reads f′ at the dragged x₀', () => {
  render(<TangentLine fn="x^2" x0={1} mode="trace" />)
  expect(screen.getByText(/slope f′\(x₀\) ≈ 2 /)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('x₀'), { target: { value: '-1' } })
  expect(screen.getByText(/slope f′\(x₀\) ≈ -2 /)).toBeInTheDocument()
})

test('error mode compares L(x) with f(x)', () => {
  render(<TangentLine fn="x^2" x0={1} mode="error" />)
  expect(screen.getByText(/L\(x\) = 3, f\(x\) = 4, error \|f\(x\) − L\(x\)\| = 1$/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('x'), { target: { value: '1.5' } })
  expect(screen.getByText(/error \|f\(x\) − L\(x\)\| = 0\.25$/)).toBeInTheDocument()
})

test('bad fn in a mode shows SimError', () => {
  render(<TangentLine fn="2*(" mode="trace" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
