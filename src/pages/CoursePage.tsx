import { Link, useParams } from 'react-router-dom'
import Tex from '../components/Tex'
import { allLessons, connectionCount, COURSE_FORMULAS, courses, type Lesson } from '../lib/content'
import { useProgressContext } from '../lib/progress'
import { NotFound } from '../App'
import LinkIcon from '../components/LinkIcon'

export default function CoursePage() {
  const { course } = useParams()
  const { statuses } = useProgressContext()
  const c = courses.find((x) => x.id === course)
  if (!c) return <NotFound />
  // Group by unit, keeping lesson order; lessons without a unit form one untitled group.
  const groups: { unit?: string; lessons: Lesson[] }[] = []
  for (const l of c.lessons) {
    const last = groups[groups.length - 1]
    if (last && last.unit === l.unit) last.lessons.push(l)
    else groups.push({ unit: l.unit, lessons: [l] })
  }
  return (
    <main className="course">
      <header className="course-head">
        <h1>{c.title}</h1>
        {COURSE_FORMULAS[c.id] && (
          <div className="emblem" aria-hidden="true">
            <Tex tex={COURSE_FORMULAS[c.id]} display />
          </div>
        )}
      </header>
      {c.lessons.length === 0 && <p>No lessons yet.</p>}
      {groups.map((g, i) => (
        <section key={i}>
          {g.unit && (
            <h2>
              {g.unit}{' '}
              <span className="count">
                {g.lessons.length} lessons
                {g.lessons.every((l) => statuses.get(`lesson:${c.id}/${l.slug}`) === 'done') && (
                  <span className="unit-done">
                    {' · all done '}
                    <span className="qed" aria-hidden="true" />
                  </span>
                )}
              </span>
            </h2>
          )}
          <ol className={c.lessons.some((l) => l.week != null) ? 'lessons has-weeks' : 'lessons'}>
            {g.lessons.map((l) => (
              <li key={l.slug} className={statuses.get(`lesson:${c.id}/${l.slug}`) === 'done' ? 'done' : undefined}>
                <span className="num">{String(l.order).padStart(2, '0')}</span>
                <Link to={`/${c.id}/${l.slug}`}>{l.title}</Link>
                {statuses.get(`lesson:${c.id}/${l.slug}`) === 'done' && (
                  <span className="tick" aria-label="Done">
                    ✓
                  </span>
                )}
                {l.week != null && <span className="badge">Week {l.week}</span>}
                <LinkBadge n={connectionCount(l, allLessons)} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  )
}

function LinkBadge({ n }: { n: number }) {
  if (!n) return null
  return (
    <span className="badge link-badge" title={`Connected to ${n} lesson${n > 1 ? 's' : ''} in another course`}>
      <LinkIcon /> {n}
      <span className="sr-only"> connections</span>
    </span>
  )
}
