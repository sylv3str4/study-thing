import { fireEvent, render, screen } from '@testing-library/react'
import PCACloud from './PCACloud'

test('PCACloud: variance along u peaks at PC1', () => {
  render(<PCACloud points={[[2, 0], [-2, 0], [0, 1], [0, -1]]} />)
  expect(screen.getByText(/Var\(uᵀ\(x − x̄\)\) = 2$/)).toBeInTheDocument()
  expect(screen.getByText(/λ₁ = 2, λ₂ = 0.5, explained λ₁\/\(λ₁\+λ₂\) = 0.8/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('direction θ'), { target: { value: String(Math.PI / 2) } })
  expect(screen.getByText(/Var\(uᵀ\(x − x̄\)\) = 0.5$/)).toBeInTheDocument()
})

test('PCACloud: default cloud, outlier toggle, degenerate input', () => {
  const { unmount } = render(<PCACloud />)
  const before = screen.getByText(/λ₁ =/).textContent
  fireEvent.click(screen.getByLabelText(/outlier/))
  expect(screen.getByText(/λ₁ =/).textContent).not.toBe(before)
  unmount()
  render(<PCACloud points={[]} />)
  expect(screen.getByText(/Need at least 2 points/)).toBeInTheDocument()
})
