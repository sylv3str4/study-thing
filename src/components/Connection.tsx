import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { allLessons, COURSE_TITLES, linksFor } from '../lib/content'
import LinkIcon from './LinkIcon'

type L = { course: string; slug: string; title: string; connections: string[] }

function LessonLink({ l }: { l: L }) {
  return (
    <Link to={`/${l.course}/${l.slug}`}>
      {COURSE_TITLES[l.course] ?? l.course} · {l.title}
    </Link>
  )
}

/** Inline callout in a lesson: links to a related lesson, usually in the other course. */
export default function Connection({ to, children, lessons = allLessons }: { to: string; children?: ReactNode; lessons?: L[] }) {
  const target = lessons.find((l) => `${l.course}/${l.slug}` === to)
  return (
    <aside className="connection">
      <div className="connection-head">
        <LinkIcon /> Connection:{' '}
        {target ? <LessonLink l={target} /> : <span className="muted">{to} (coming soon)</span>}
      </div>
      {children && <div>{children}</div>}
    </aside>
  )
}

/** End-of-lesson list of every lesson this one links to, and every lesson that links here. */
export function ConnectionsPanel({ lesson, lessons = allLessons }: { lesson: L; lessons?: L[] }) {
  const { outgoing, incoming } = linksFor(lesson, lessons)
  const all = [...outgoing, ...incoming.filter((l) => !outgoing.includes(l))]
  if (!all.length) return null
  return (
    <section className="connections-panel" aria-labelledby="connections-title">
      <h2 id="connections-title">Connections</h2>
      <ul>
        {all.map((l) => (
          <li key={`${l.course}/${l.slug}`}>
            <LessonLink l={l} />
          </li>
        ))}
      </ul>
    </section>
  )
}
