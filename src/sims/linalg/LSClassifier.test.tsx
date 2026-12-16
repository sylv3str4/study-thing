import { fireEvent, render, screen } from '@testing-library/react'
import LSClassifier from './LSClassifier'

test('LSClassifier shows a confusion matrix for the default points', () => {
  render(<LSClassifier />)
  expect(screen.getByText(/TP = \d+, FN = \d+, FP = \d+, TN = \d+ · error rate = /)).toBeInTheDocument()
  // At α = 1 no default negative scores high enough to be predicted positive.
  fireEvent.change(screen.getByLabelText('threshold α'), { target: { value: '1' } })
  expect(screen.getByText(/FP = 0/)).toBeInTheDocument()
})

test('LSClassifier: separable 1-D data and collinear points', () => {
  const { unmount } = render(<LSClassifier points={[[-2, 1, -1], [-1, -1, -1], [1, 1, 1], [2, -1, 1]]} />)
  expect(screen.getByText(/TP = 2, FN = 0, FP = 0, TN = 2 · error rate = 0$/)).toBeInTheDocument()
  unmount()
  render(<LSClassifier points={[[0, 0, 1], [1, 1, -1], [2, 2, 1]]} />)
  expect(screen.getByText(/singular/)).toBeInTheDocument()
})
