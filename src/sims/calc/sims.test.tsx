import { fireEvent, render, screen } from '@testing-library/react'
import TangentLine from './TangentLine'
import RiemannSum from './RiemannSum'
import LimitZoom from './LimitZoom'

test('TangentLine shows the tangent slope', () => {
  render(<TangentLine fn="x^2" x0={1} />)
  expect(screen.getByText(/tangent slope f′\(1\) ≈ 2\b/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('h'), { target: { value: '0.5' } })
  expect(screen.getByText(/secant slope = 2.5\b/)).toBeInTheDocument()
})

test('RiemannSum updates with n and mode', () => {
  render(<RiemannSum fn="x^2" a={0} b={1} exact={1 / 3} />)
  fireEvent.change(screen.getByLabelText('n (rectangles)'), { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: 'right' }))
  expect(screen.getByText(/sum = 1 ·/)).toBeInTheDocument()
})

test('LimitZoom reports a delta, and none for a wrong limit', () => {
  const { unmount } = render(<LimitZoom fn="2x" a={0} L={0} />)
  fireEvent.change(screen.getByLabelText('ε'), { target: { value: '0.1' } })
  expect(screen.getByText(/δ ≈ 0\.0[45]/)).toBeInTheDocument()
  unmount()
  render(<LimitZoom fn="x+1" a={0} L={0} />)
  fireEvent.change(screen.getByLabelText('ε'), { target: { value: '0.1' } })
  expect(screen.getByText(/No δ works/)).toBeInTheDocument()
})

test('bad fn renders an error instead of crashing', () => {
  render(<RiemannSum fn="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
