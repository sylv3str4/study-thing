import { fireEvent, render, screen } from '@testing-library/react'
import ConstrainedLS from './ConstrainedLS'

test('ConstrainedLS defaults give x̂ = [0, 2], z = 2', () => {
  render(<ConstrainedLS />)
  expect(screen.getByText(/x̂ = \[0, 2\] · z = 2 ·/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('d'), { target: { value: '4' } })
  expect(screen.getByText(/x̂ = \[1, 3\] · z = 0 ·/)).toBeInTheDocument()
})

test('ConstrainedLS: c = 0 is reported', () => {
  render(<ConstrainedLS c={[0, 0]} />)
  expect(screen.getByText(/c = 0: the constraint does not define a line/)).toBeInTheDocument()
})
