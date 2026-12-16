import { fireEvent, render, screen } from '@testing-library/react'
import Dynamics from './Dynamics'

test('Dynamics: default sink is stable', () => {
  render(<Dynamics />)
  expect(screen.getByText(/λ = 0.7, 0.4/)).toBeInTheDocument()
  expect(screen.getByText(/spectral radius ρ = 0.7: stable/)).toBeInTheDocument()
})

test('Dynamics: presets, continuous mode and complex eigenvalues', () => {
  const { unmount } = render(<Dynamics preset="spiral" />)
  expect(screen.getByText(/λ = 0.8 \+ 0.5i, 0.8 − 0.5i/)).toBeInTheDocument()
  expect(screen.getByText(/ρ = 0.9434: stable/)).toBeInTheDocument()
  unmount()
  const r2 = render(<Dynamics preset="leslie" />)
  expect(screen.getByText(/ρ = 1.4142: unstable/)).toBeInTheDocument()
  r2.unmount()
  const r3 = render(<Dynamics A={[[-1, 0], [0, -2]]} mode="continuous" />)
  expect(screen.getByText(/max Re λ = -1: stable/)).toBeInTheDocument()
  r3.unmount()
})

test('Dynamics: pagerank bar chart converges', () => {
  render(<Dynamics preset="pagerank" />)
  fireEvent.change(screen.getByLabelText('steps'), { target: { value: '50' } })
  expect(screen.getByText(/x_50 = \[0.3871, 0.129, 0.2903, 0.1935\]/)).toBeInTheDocument()
  expect(screen.getByText(/Converged to the dominant eigenvector/)).toBeInTheDocument()
})

test('Dynamics: bad matrix', () => {
  render(<Dynamics A={[[1, 2], [3]]} />)
  expect(screen.getByRole('alert')).toHaveTextContent(/square n×n matrix/)
})
