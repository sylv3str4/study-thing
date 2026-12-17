import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Mafs pans the plot on drag by default, which swallows a phone swipe that starts on a sim (the page won't
// scroll) and lets a stray mouse drag slide the framed view away. Draggable points have their own handlers.
test('every <Mafs> plot has panning turned off', () => {
  const files = readdirSync('src/sims', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'))
  const offenders = files.flatMap((f) =>
    [...readFileSync(join('src/sims', f), 'utf8').matchAll(/<Mafs\b[^>]*>/g)].filter((m) => !m[0].includes('pan={false}')).map(() => f),
  )
  expect(offenders).toEqual([])
})

test('lesson CSS lets the page scroll when a touch starts on a plot', () => {
  const css = readFileSync('src/styles.css', 'utf8')
  expect(css).toMatch(/\.MafsView\s*\{[^}]*touch-action:\s*manipulation/)
})
