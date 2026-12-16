import { fireEvent, render, screen } from '@testing-library/react'
import SlopeField from './SlopeField'

test('SlopeField Euler readout, h change, and bad input', () => {
  const { unmount } = render(<SlopeField F="y" x0={0} y0={1} exact="exp(x)" />)
  expect(screen.getByText(/10 steps of h = 0\.1\): y\(1\) ≈ 2\.593742 · exact = 2\.718282/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('h (step size)'), { target: { value: '0.5' } })
  expect(screen.getByText(/2 steps of h = 0\.5\): y\(1\) ≈ 2\.25\b/)).toBeInTheDocument()
  unmount()
  render(<SlopeField F="y + z" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})

test('SlopeField reports an undefined slope', () => {
  render(<SlopeField F="1/(y-1)" x0={0} y0={1} />)
  expect(screen.getByText(/Euler stopped/)).toBeInTheDocument()
})
