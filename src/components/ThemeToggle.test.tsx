import { fireEvent, render, screen } from '@testing-library/react'
import ThemeToggle from './ThemeToggle'

test('the theme toggle flips data-theme on <html> and remembers the choice', () => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  render(<ThemeToggle />)
  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('study-theme')).toBe('dark')
  fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }))
  expect(document.documentElement.dataset.theme).toBe('light')
})
