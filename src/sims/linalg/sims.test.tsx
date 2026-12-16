import { render, screen } from '@testing-library/react'
import MatrixTransform from './MatrixTransform'

test('MatrixTransform shows det and eigen readouts', () => {
  render(<MatrixTransform matrix={[[2, 1], [1, 2]]} show={['eigen', 'svd', 'fundamental', 'columns']} />)
  expect(screen.getByText(/det A = 3\b/)).toBeInTheDocument()
  expect(screen.getByText(/λ1 = 3 along/)).toBeInTheDocument()
  expect(screen.getByText(/rank ≈ 2/)).toBeInTheDocument()
  expect(screen.getByText(/σ₁ = 3, σ₂ = 1/)).toBeInTheDocument()
})

test('MatrixTransform: singular matrix and complex eigenvalues', () => {
  const { unmount } = render(<MatrixTransform matrix={[[1, 2], [2, 4]]} show={['fundamental']} />)
  expect(screen.getByText(/rank ≈ 1/)).toBeInTheDocument()
  unmount()
  render(<MatrixTransform matrix={[[0, -1], [1, 0]]} show={['eigen']} />)
  expect(screen.getByText(/complex eigenvalues/)).toBeInTheDocument()
})
