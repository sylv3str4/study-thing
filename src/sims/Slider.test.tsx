import { render } from '@testing-library/react'
import { SimFrame } from './Slider'

test('sim readout is not a live region (it changes on every drag frame)', () => {
  const { container } = render(<SimFrame title="t" readout="x = 1">body</SimFrame>)
  expect(container.querySelector('.readout')).not.toHaveAttribute('aria-live')
})
