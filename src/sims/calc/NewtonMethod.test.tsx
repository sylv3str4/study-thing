import { fireEvent, render, screen } from '@testing-library/react'
import NewtonMethod from './NewtonMethod'

test('steps toward √2', () => {
  render(<NewtonMethod />)
  expect(screen.getByText('x₁ = 1')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
  expect(screen.getByText('x₁ = 1 · x₂ = 1.5 · x₃ = 1.416667')).toBeInTheDocument()
})

test('reports f′=0 when x₁ is dragged to 0', () => {
  render(<NewtonMethod fn="x^2-2" x1={1} />)
  fireEvent.change(screen.getByLabelText('x₁'), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
  expect(screen.getByText(/f′\(x₁\) = 0/)).toBeInTheDocument()
})

test('reports divergence for cbrt', () => {
  render(<NewtonMethod fn="cbrt(x)" x1={1} />)
  for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
  expect(screen.getByText(/diverged/)).toBeInTheDocument()
})

test('bad fn shows SimError', () => {
  render(<NewtonMethod fn="2*(" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
