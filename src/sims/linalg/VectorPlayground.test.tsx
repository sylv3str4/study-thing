import { fireEvent, render, screen } from '@testing-library/react'
import VectorPlayground from './VectorPlayground'

test('VectorPlayground default readouts', () => {
  render(<VectorPlayground />)
  expect(screen.getByText(/x \+ y = \[3, 3\]/)).toBeInTheDocument()
  expect(screen.getByText(/xᵀy = 4, ‖x‖₂ = 2.236, ‖y‖₂ = 2.236/)).toBeInTheDocument()
  expect(screen.getByText(/θ = 36.9°/)).toBeInTheDocument()
})

test('VectorPlayground scale, projection and Cauchy-Schwarz', () => {
  render(<VectorPlayground x={[2, 2]} y={[1, 0]} show={['scale', 'projection', 'cs']} />)
  fireEvent.change(screen.getByLabelText('α'), { target: { value: '-1' } })
  expect(screen.getByText(/αx = \[-2, -2\]/)).toBeInTheDocument()
  expect(screen.getByText(/= \[2, 0\], residual = \[0, 2\]/)).toBeInTheDocument()
  expect(screen.getByText(/\|xᵀy\| = 2 ≤ ‖x‖‖y‖ = 2.828$/)).toBeInTheDocument()
})

test('VectorPlayground degenerate: y = 0, parallel vectors, bad props', () => {
  const { unmount } = render(<VectorPlayground y={[0, 0]} show={['angle', 'projection']} />)
  expect(screen.getByText(/θ = undefined \(y = 0\)/)).toBeInTheDocument()
  expect(screen.getByText(/span\(y\) = undefined \(y = 0\)/)).toBeInTheDocument()
  unmount()
  const r2 = render(<VectorPlayground x={[1, 2]} y={[-2, -4]} show={['cs']} />)
  expect(screen.getByText(/equal \(parallel\)/)).toBeInTheDocument()
  r2.unmount()
  render(<VectorPlayground x={[1, 2, 3]} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/list of 2 numbers/)
})
