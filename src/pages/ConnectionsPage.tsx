import { Link } from 'react-router-dom'
import { allLessons, linksFor } from '../lib/content'

type L = { course: string; slug: string; title: string; unit?: string; connections: string[] }

/** Every cross-course pair once, as [lesson in `from`, lesson in the other course], in `from` lesson order. */
export function connectionPairs<T extends L>(lessons: T[], from: string): [T, T][] {
  return lessons
    .filter((l) => l.course === from)
    .flatMap((l) => {
      const { outgoing, incoming } = linksFor(l, lessons)
      const others = [...new Set([...outgoing, ...incoming])].filter((o) => o.course !== from)
      return others.map((o): [T, T] => [l, o])
    })
}

const href = (l: L) => `/${l.course}/${l.slug}`

export function ConnectionsTable({ lessons = allLessons }: { lessons?: L[] }) {
  const pairs = connectionPairs(lessons, 'calc1')
  if (!pairs.length) return <p>No connections yet. They appear as lessons in both courses are written.</p>
  const units: { unit: string; rows: [L, L][] }[] = []
  for (const p of pairs) {
    const unit = p[0].unit ?? 'Other'
    const last = units[units.length - 1]
    if (last?.unit === unit) last.rows.push(p)
    else units.push({ unit, rows: [p] })
  }
  return (
    <>
      {units.map((u) => (
        <section key={u.unit}>
          <h2>{u.unit}</h2>
          <table className="pairs">
            <thead>
              <tr>
                <th scope="col">Calculus 1</th>
                <th scope="col">Linear Algebra</th>
              </tr>
            </thead>
            <tbody>
              {u.rows.map(([c, l]) => (
                <tr key={`${c.slug}|${l.slug}`}>
                  <td><Link to={href(c)}>{c.title}</Link></td>
                  <td><Link to={href(l)}>{l.title}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  )
}

export default function ConnectionsPage() {
  return (
    <main>
      <h1>Connections between courses</h1>
      <p className="muted">Where an idea from Calculus 1 reappears in Linear Algebra, and the other way round. Each lesson explains the link in a callout.</p>
      <ConnectionsTable />
    </main>
  )
}
