import { render } from '@testing-library/react'
import { SimFrame } from './Slider'

test('sim readout is not a live region (it changes on every drag frame)', () => {
  const { container } = render(<SimFrame title="t" readout="x = 1">body</SimFrame>)
  expect(container.querySelector('.readout')).not.toHaveAttribute('aria-live')
})

test('a touch that starts on a draggable point does not scroll the page; one on the plot does', () => {
  const { container } = render(
    <SimFrame title="t">
      <svg>
        <g className="mafs-movable-point">
          <circle className="hit" />
        </g>
        <rect className="plot" />
      </svg>
    </SimFrame>,
  )
  const touch = (sel: string) => {
    const e = new Event('touchstart', { bubbles: true, cancelable: true })
    container.querySelector(sel)!.dispatchEvent(e)
    return e.defaultPrevented
  }
  expect(touch('.hit')).toBe(true)
  expect(touch('.plot')).toBe(false)
})
