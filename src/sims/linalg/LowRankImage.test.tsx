import { fireEvent, render, screen } from '@testing-library/react'
import LowRankImage from './LowRankImage'

test('LowRankImage: default readout and full rank', () => {
  render(<LowRankImage />)
  expect(screen.getByText(/storage k\(2n\+1\) = 645 vs n² = 4096/)).toBeInTheDocument()
  expect(screen.getByText(/η5 = 0\.\d+/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('rank k'), { target: { value: '64' } })
  expect(screen.getByText(/η64 = 1$/)).toBeInTheDocument()
})

test('LowRankImage: bad size', () => {
  render(<LowRankImage size={0} />)
  expect(screen.getByText(/size must be a whole number/)).toBeInTheDocument()
})
