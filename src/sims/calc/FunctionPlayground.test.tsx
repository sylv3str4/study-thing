import { fireEvent, render, screen } from '@testing-library/react'
import FunctionPlayground from './FunctionPlayground'

test('plain mode names the symmetry', () => {
  render(<FunctionPlayground fn="x^3" />)
  expect(screen.getByText(/f is odd/)).toBeInTheDocument()
})

test('transform mode reads back the sliders', () => {
  render(<FunctionPlayground fn="x^2" mode="transform" />)
  expect(screen.getByText(/= 1·f\(1\(x − 0\)\) \+ 0/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('c'), { target: { value: '2' } })
  expect(screen.getByText(/= 1·f\(1\(x − 2\)\) \+ 0/)).toBeInTheDocument()
})

test('inverse mode counts horizontal-line crossings', () => {
  render(<FunctionPlayground fn="x^2" mode="inverse" />)
  expect(screen.getByText(/crosses f 2 times/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('probe y'), { target: { value: '-1' } })
  expect(screen.getByText(/crosses f 0 times/)).toBeInTheDocument()
})

test('bad fn shows SimError', () => {
  render(<FunctionPlayground fn="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
