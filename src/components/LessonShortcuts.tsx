import { useEffect, useRef } from 'react'
import { scrollToEl } from './LessonOutline'

const KEYS: [string, string][] = [
  ['J', 'Next problem'],
  ['K', 'Previous problem'],
  ['A', 'Go to the answer box'],
  ['Enter', 'Check the answer'],
  ['Esc', 'Leave the answer box'],
  ['S', 'Show or hide the solution'],
  ['?', 'Show this list'],
]

const problems = () => [...document.querySelectorAll<HTMLElement>('main.lesson .problem')]
// The problem holding focus, else the first one still on screen.
const current = () =>
  (document.activeElement as HTMLElement | null)?.closest?.<HTMLElement>('.problem') ?? problems().find((p) => p.getBoundingClientRect().bottom > 100)

/** Single-key shortcuts for working through a lesson's problems. Keys are ignored while typing in a field. */
export default function LessonShortcuts() {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
      const t = e.target as HTMLElement
      if (t.closest?.('input, textarea, select, [contenteditable="true"]')) {
        if (e.key === 'Escape') {
          t.blur()
          t.closest<HTMLElement>('.problem')?.focus({ preventScroll: true })
        }
        return
      }
      if (dialog.current?.open) return
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key === 'j' || key === 'k') {
        const all = problems()
        const focused = (document.activeElement as HTMLElement | null)?.closest?.<HTMLElement>('.problem')
        const target = focused
          ? all[all.indexOf(focused) + (key === 'j' ? 1 : -1)]
          : key === 'j'
            ? all.find((p) => p.getBoundingClientRect().top > 110)
            : all.filter((p) => p.getBoundingClientRect().top < 70).pop()
        if (target) scrollToEl(target)
      } else if (key === 'a') {
        const input = current()?.querySelector<HTMLInputElement>('.answer input')
        if (!input) return
        input.focus()
      } else if (key === 's') {
        current()?.querySelector<HTMLButtonElement>('[data-action="solution"]')?.click()
      } else if (key === '?') {
        dialog.current?.showModal?.()
      } else return
      e.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button type="button" className="shortcuts-button" title="Keyboard shortcuts (?)" onClick={() => dialog.current?.showModal?.()}>
        <kbd aria-hidden="true">?</kbd> Shortcuts
      </button>
      <dialog ref={dialog} className="shortcuts" aria-labelledby="shortcuts-title" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <h2 id="shortcuts-title">Keyboard shortcuts</h2>
        <dl>
          {KEYS.map(([k, what]) => (
            <div key={k}>
              <dt>
                <kbd>{k}</kbd>
              </dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
        <form method="dialog">
          <button>Close</button>
        </form>
      </dialog>
    </>
  )
}
