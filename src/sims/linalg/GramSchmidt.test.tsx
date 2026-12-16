import { fireEvent, render, screen } from '@testing-library/react'
import GramSchmidt from './GramSchmidt'

test('GramSchmidt defaults give q₁, q₂ and R', () => {
  render(<GramSchmidt />)
  expect(screen.getByText(/q₁ = \[0\.6, 0\.8\]/)).toBeInTheDocument()
  expect(screen.getByText(/q₂ = \[0\.8, -0\.6\]/)).toBeInTheDocument()
  expect(screen.getByText(/r₁₁ = 5, r₁₂ = 0\.6, r₂₂ = 0\.8/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('step'), { target: { value: '1' } })
  expect(screen.queryByText(/q₂ =/)).not.toBeInTheDocument()
})

test('GramSchmidt: dependent and zero vectors', () => {
  const { unmount } = render(<GramSchmidt a1={[1, 2]} a2={[2, 4]} />)
  expect(screen.getByText(/q̃₂ = 0: a₂ is dependent, skipped/)).toBeInTheDocument()
  unmount()
  render(<GramSchmidt a1={[0, 0]} />)
  expect(screen.getByText(/a₁ = 0/)).toBeInTheDocument()
})
