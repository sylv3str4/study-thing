import { fireEvent, render, screen } from '@testing-library/react'
import AreaBetween from './AreaBetween'

test('AreaBetween area, volumes, arc and bad input', () => {
  const { unmount } = render(<AreaBetween />)
  expect(screen.getByText(/area = .* = 0\.166667/)).toBeInTheDocument()
  unmount()
  render(<AreaBetween f="sqrt(x)" g="0" mode="washer" />)
  expect(screen.getByText(/volume = 1\.570796/)).toBeInTheDocument()
})

test('AreaBetween shell and arc modes', () => {
  const { unmount } = render(<AreaBetween f="2x^2 - x^3" g="0" a={0} b={2} mode="shell" />)
  expect(screen.getByText(/volume = .* = 10\.053096/)).toBeInTheDocument()
  unmount()
  render(<AreaBetween f="x^(3/2)" a={1} b={4} mode="arc" />)
  expect(screen.getByText(/polygon length \(n = 4\)/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('n (segments)'), { target: { value: '1' } })
  expect(screen.getByText(/polygon length \(n = 1\) = 7\.615773/)).toBeInTheDocument()
  expect(screen.getByText(/arc length ≈ 7\.633705/)).toBeInTheDocument()
})

test('AreaBetween degenerate input', () => {
  const { unmount } = render(<AreaBetween g="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse g/)
  unmount()
  render(<AreaBetween a={1} b={1} />)
  expect(screen.getByText(/Need a < b/)).toBeInTheDocument()
})
