import { fireEvent, render, screen } from '@testing-library/react'
import Slider, { SimFrame } from './Slider'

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

test('a resettable sim invites a first try, then offers Reset, which restores its starting state', async () => {
  const { useState } = await import('react')
  const { resettable } = await import('./Slider')
  function Demo() {
    const [v, setV] = useState(1)
    return <SimFrame title="demo" controls={<Slider label="v" value={v} min={0} max={5} onChange={setV} />} readout={`v is ${v}`}>plot</SimFrame>
  }
  const Sim = resettable(Demo)
  render(<Sim />)
  expect(screen.getByText('Try it: move the slider')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Reset' })).toBeNull()
  fireEvent.input(screen.getByLabelText('v'), { target: { value: '3' } })
  fireEvent.change(screen.getByLabelText('v'), { target: { value: '3' } })
  expect(screen.getByText('v is 3')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
  expect(screen.getByText('v is 1')).toBeInTheDocument()
  expect(screen.getByText('Try it: move the slider')).toBeInTheDocument()
})
