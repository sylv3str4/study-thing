import { fireEvent, render, screen } from '@testing-library/react'
import HyperplaneGradient from './HyperplaneGradient'

test('HyperplaneGradient halfspace: default and a = 0', () => {
  const { unmount } = render(<HyperplaneGradient />)
  expect(screen.getByText(/distance from origin \|b\|\/‖a‖ = 0\.894/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('b'), { target: { value: '-4' } })
  expect(screen.getByText(/= 1\.789/)).toBeInTheDocument()
  unmount()
  render(<HyperplaneGradient a={[0, 0]} b={-1} />)
  expect(screen.getByText(/a = 0: no hyperplane.*empty/)).toBeInTheDocument()
})

test('HyperplaneGradient gradient and descent', () => {
  const { unmount } = render(<HyperplaneGradient mode="gradient" />)
  expect(screen.getByText(/f\(x₀\) = 7 · ∇f\(x₀\) = \[4, 6\]/)).toBeInTheDocument()
  unmount()
  const r = render(<HyperplaneGradient mode="descent" />)
  expect(screen.getByText(/converges: ‖∇f‖ < 10⁻³ after \d+ steps/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('α (step size)'), { target: { value: '0.4' } })
  expect(screen.getByText(/diverges/)).toBeInTheDocument()
  r.unmount()
  render(<HyperplaneGradient mode="gradient" H={[[1, 0], [0, -1]]} />)
  expect(screen.getByText(/not positive definite/)).toBeInTheDocument()
})

test('HyperplaneGradient rejects bad props', () => {
  render(<HyperplaneGradient H={[[1, 2]]} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/2×2/)
})
