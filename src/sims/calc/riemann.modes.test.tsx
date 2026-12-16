import { fireEvent, render, screen } from '@testing-library/react'
import { riemannSum, simpson, trapezoid } from './math'
import RiemannSum from './RiemannSum'

const inv = (x: number) => 1 / x

test('trapezoid and simpson', () => {
  expect(trapezoid(inv, 1, 2, 10)).toBeCloseTo(0.693771, 6)
  expect(simpson(inv, 1, 2, 10)).toBeCloseTo(0.69315, 6)
  expect(trapezoid((x) => 1 / (1 + x), 0, 2, 2)).toBeCloseTo(7 / 6, 12)
  const g = (x: number) => Math.cos(x * x)
  expect(trapezoid(g, 0, 1, 8)).toBeCloseTo(0.902333, 6)
  expect(riemannSum(g, 0, 1, 8, 'mid')).toBeCloseTo(0.90562, 6)
})

test('simpson snaps odd n up to even, and riemannSum dispatches the new modes', () => {
  expect(simpson(inv, 1, 2, 9)).toBe(simpson(inv, 1, 2, 10))
  expect(riemannSum(inv, 1, 2, 10, 'trap')).toBe(trapezoid(inv, 1, 2, 10))
  expect(riemannSum(inv, 1, 2, 10, 'simpson')).toBe(simpson(inv, 1, 2, 10))
})

test('RiemannSum trap and simpson modes show an error-vs-n readout', () => {
  render(<RiemannSum fn="1/x" a={1} b={2} exact={Math.log(2)} />)
  fireEvent.change(screen.getByLabelText('n (rectangles)'), { target: { value: '10' } })
  fireEvent.click(screen.getByRole('button', { name: 'trap' }))
  expect(screen.getByText(/sum = 0\.693771/)).toBeInTheDocument()
  expect(screen.getByText(/\|error\| vs n/)).toBeInTheDocument()
  fireEvent.change(screen.getByLabelText('n (rectangles)'), { target: { value: '9' } })
  fireEvent.click(screen.getByRole('button', { name: 'simpson' }))
  expect(screen.getByText(/sum = 0\.69315\b/)).toBeInTheDocument()
  expect(screen.getByText(/n snapped to even: 10/)).toBeInTheDocument()
})
