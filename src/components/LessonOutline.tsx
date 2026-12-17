import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useProgressContext } from '../lib/progress'
import { SOLVED_EVENT } from '../lib/events'

type Group = { el: HTMLElement; title: string; problems: { el: HTMLElement; id: string; n: number }[] }

const WIDE = '(min-width: 70rem)' // keep in step with the lesson grid in styles.css
const STATUS_LABEL = { correct: 'solved', attempted: 'tried, not solved yet' } as Record<string, string>

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia?.(query).matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export function scrollToEl(el: HTMLElement) {
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView?.({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.tabIndex = -1
  el.focus({ preventScroll: true })
}

/**
 * The lesson's sections, each with a dot per problem coloured by status. Read from the rendered article (MDX gives
 * no outline), so it must render inside the same Suspense as the article: its layout effect then runs after the
 * article is in the DOM. A fixed rail on wide screens, a collapsible "On this page" at the top otherwise.
 */
export default function LessonOutline() {
  const { statuses } = useProgressContext()
  const [groups, setGroups] = useState<Group[]>([])
  const [active, setActive] = useState(0)
  const wide = useMedia(WIDE)
  const details = useRef<HTMLDetailsElement>(null)
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set())
  useEffect(() => {
    const on = (e: Event) => setFresh((s) => new Set(s).add((e as CustomEvent<string>).detail))
    document.addEventListener(SOLVED_EVENT, on)
    return () => document.removeEventListener(SOLVED_EVENT, on)
  }, [])

  useLayoutEffect(() => {
    const article = document.querySelector<HTMLElement>('main.lesson article')
    if (!article) return
    const out: Group[] = [{ el: article.querySelector('h1') ?? article, title: 'Introduction', problems: [] }]
    let n = 0
    for (const el of article.querySelectorAll<HTMLElement>('h2, .problem[data-problem-id]')) {
      if (el.tagName === 'H2') {
        if (!el.closest('.problem, .example, .sim')) out.push({ el, title: el.textContent ?? '', problems: [] })
      } else out[out.length - 1].problems.push({ el, id: el.dataset.problemId!, n: ++n })
    }
    // an intro with nothing in it is not worth a row
    setGroups(out.length > 1 && out[0].problems.length === 0 ? out.slice(1) : out)
  }, [])

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let i = 0
      groups.forEach((g, j) => {
        if (g.el.getBoundingClientRect().top < 140) i = j
      })
      setActive(i)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [groups])

  const problems = groups.flatMap((g) => g.problems)
  if (groups.length < 2 && problems.length === 0) return null
  const solved = problems.filter((p) => statuses.get(p.id) === 'correct').length
  const go = (el: HTMLElement) => {
    if (details.current) details.current.open = false
    scrollToEl(el)
  }

  const list = (
    <ol className="outline-list">
      {groups.map((g, i) => (
        <li key={i} className={i === active ? 'active' : undefined}>
          <button type="button" className="outline-section" aria-current={i === active ? 'location' : undefined} onClick={() => go(g.el)}>
            {g.title}
          </button>
          {g.problems.length > 0 && (
            <span className="outline-dots">
              {g.problems.map((p) => {
                const status = statuses.get(p.id)
                const label = `Problem ${p.n}${status ? `, ${STATUS_LABEL[status] ?? status}` : ''}`
                return <button key={p.id} type="button" className={`dot ${status ?? ''}${fresh.has(p.id) ? ' fresh' : ''}`} aria-label={label} title={label} onClick={() => go(p.el)} />
              })}
            </span>
          )}
        </li>
      ))}
    </ol>
  )
  const tally = problems.length > 0 && <span className="outline-tally">{`${solved} / ${problems.length} solved`}</span>

  return wide ? (
    <nav className="outline-rail" aria-label="Lesson outline">
      <p className="outline-title">On this page</p>
      {list}
      {tally}
    </nav>
  ) : (
    <details className="outline-compact" ref={details}>
      <summary>
        On this page {tally}
      </summary>
      <nav aria-label="Lesson outline">{list}</nav>
    </details>
  )
}
