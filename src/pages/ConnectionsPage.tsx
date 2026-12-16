import { Link } from 'react-router-dom'
import MathText from '../components/MathText'
import { allLessons, linksFor } from '../lib/content'
import LinkIcon from '../components/LinkIcon'

type L = { course: string; slug: string; title: string; unit?: string; connections: string[]; connectionNotes?: Record<string, string> }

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
const key = (l: L) => `${l.course}/${l.slug}`

export function ConnectionsTable({ lessons = allLessons }: { lessons?: L[] }) {
  const pairs = connectionPairs(lessons, 'calc1')
  if (!pairs.length) return <p>No connections yet. They appear as lessons in both courses are written.</p>
  // unit -> Calculus lesson -> its Linear Algebra partners, in lesson order
  const units: { unit: string; groups: { calc: L; partners: L[] }[] }[] = []
  for (const [c, l] of pairs) {
    const unit = c.unit ?? 'Other'
    if (units.at(-1)?.unit !== unit) units.push({ unit, groups: [] })
    const groups = units.at(-1)!.groups
    if (groups.at(-1)?.calc !== c) groups.push({ calc: c, partners: [] })
    groups.at(-1)!.partners.push(l)
  }
  return (
    <>
      {units.map((u) => (
        <section key={u.unit} className="conn-unit">
          <h2>{u.unit}</h2>
          {u.groups.map(({ calc, partners }) => (
            <article key={calc.slug} className="conn-group">
              <h3>
                <Link to={href(calc)}>{calc.title}</Link>
              </h3>
              <ul>
                {partners.map((l) => {
                  const why = calc.connectionNotes?.[key(l)] ?? l.connectionNotes?.[key(calc)]
                  return (
                    <li key={l.slug}>
                      <LinkIcon />
                      <Link to={href(l)}>{l.title}</Link>
                      {why && (
                        <p>
                          <MathText text={why} />
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            </article>
          ))}
        </section>
      ))}
    </>
  )
}

export default function ConnectionsPage() {
  return (
    <main>
      <h1>Connections between courses</h1>
      <p className="muted">Where an idea from Calculus 1 comes back in Linear Algebra. Under each Calculus lesson: the Linear Algebra lessons it leads to, and why. Both lessons explain the link in full.</p>
      <ConnectionsTable />
    </main>
  )
}
