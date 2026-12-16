import { fireEvent, render, screen } from '@testing-library/react'
import PartialSums from './PartialSums'

test('PartialSums readout, N change, comparison, and bad input', () => {
  const { unmount } = render(<PartialSums term="1/(n*(n+1))" limit={1} compare="1/n^2" />)
  expect(screen.getByText(/s_10 = 0\.909091 · limit = 1 · \|s_N − limit\| = 0\.090909/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('N (terms)'), { target: { value: '100' } })
  expect(screen.getByText(/s_100 = 0\.990099/)).toBeInTheDocument()
  expect(screen.getByText(/comparison s_100 = 1\.634984/)).toBeInTheDocument()
  unmount()
  render(<PartialSums term="1/k" />)
  expect(screen.getByRole('alert')).toHaveTextContent(/can't parse/)
})
