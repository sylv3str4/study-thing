import { Link, useParams } from 'react-router-dom'
import { courses, type Lesson } from '../lib/content'
import { NotFound } from '../App'

export default function CoursePage() {
  const { course } = useParams()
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
    <main>
      <h1>{c.title}</h1>
      {c.lessons.length === 0 && <p>No lessons yet.</p>}
      {groups.map((g, i) => (
        <section key={i}>
          {g.unit && <h2>{g.unit}</h2>}
          <ol className="lessons">
            {g.lessons.map((l) => (
              <li key={l.slug}>
                <Link to={`/${c.id}/${l.slug}`}>{l.title}</Link>
                {l.week != null && <span className="badge">Week {l.week}</span>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  )
}
