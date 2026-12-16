import { fireEvent, render, screen } from '@testing-library/react'
import TaylorPoly from './TaylorPoly'

test('TaylorPoly error readout, degree change, and bad input', () => {
  const { unmount } = render(<TaylorPoly fn="cos(x)" a={0} nMax={8} R={Infinity} />)
  // default n = 2, x = 1: T₂(1) = 0.5
  expect(screen.getByText(/f\(x\) = 0\.540302 · T_2\(x\) = 0\.5 · \|error\| = 0\.040302/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('n (degree)'), { target: { value: '4' } })
  expect(screen.getByText(/T_4\(x\) = 0\.541667/)).toBeInTheDocument()
  unmount()
  render(<TaylorPoly fn="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't differentiate/)
})

test('TaylorPoly flags a center where f is undefined', () => {
  render(<TaylorPoly fn="log(x)" a={0} mode="partial" />)
  expect(screen.getByText(/undefined at a = 0/)).toBeInTheDocument()
})
