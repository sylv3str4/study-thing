import { fireEvent, render, screen } from '@testing-library/react'
import LeastSquaresFit from './LeastSquaresFit'

test('LeastSquaresFit fits a line to the default points', () => {
  render(<LeastSquaresFit controls={['degree', 'ridge', 'split']} />)
  expect(screen.getByText(/θ = \[/)).toBeInTheDocument()
  expect(screen.getByText(/test RMS = /)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('degree'), { target: { value: '6' } })
  expect(screen.getByText(/underdetermined/)).toBeInTheDocument()
})

test('LeastSquaresFit: exact line and too few points', () => {
  const { unmount } = render(<LeastSquaresFit points={[[0, 0], [1, 1], [2, 3]]} />)
  expect(screen.getByText('θ = [-0.167, 1.5]')).toBeInTheDocument()
  unmount()
  render(<LeastSquaresFit points={[[0, 0], [1, 1]]} degree={3} />)
  expect(screen.getByText(/underdetermined/)).toBeInTheDocument()
})
