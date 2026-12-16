import { fireEvent, render, screen } from '@testing-library/react'
import TradeoffCurve from './TradeoffCurve'

test('TradeoffCurve: λ = 1 gives the midpoint', () => {
  render(<TradeoffCurve />)
  expect(screen.getByText(/x̂ = \[1, 2\] · J₁ = 5, J₂ = 5/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('λ (log scale)'), { target: { value: '2' } })
  expect(screen.getByText(/λ = 100 ·/)).toBeInTheDocument()
})

test('TradeoffCurve: p = q and bad props', () => {
  const { unmount } = render(<TradeoffCurve p={[1, 1]} q={[1, 1]} />)
  expect(screen.getByText(/p = q: both objectives are 0/)).toBeInTheDocument()
  unmount()
  render(<TradeoffCurve p={[1]} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/2-vectors/)
})
