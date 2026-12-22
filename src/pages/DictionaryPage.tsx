import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MathText from '../components/MathText'
import { courses } from '../lib/content'
import { foldText, searchTerms, terms, type Term } from '../lib/dictionary'

/** Search results are one ranked list; the full dictionary gets a heading per letter. */
function groupByLetter(list: Term[]): { letter: string; terms: Term[] }[] {
  const groups: { letter: string; terms: Term[] }[] = []
  for (const t of list) {
    const first = foldText(t.en)[0].toUpperCase()
    const letter = /[A-Z]/.test(first) ? first : '#'
    if (groups.at(-1)?.letter !== letter) groups.push({ letter, terms: [] })
    groups.at(-1)!.terms.push(t)
  }
  return groups
}

function TermList({ list }: { list: Term[] }) {
  return (
    <dl className="terms">
      {list.map((t) => (
        <div key={`${t.course}:${t.en}`}>
          <dt>
            <MathText text={t.en} />
          </dt>
          <dd className="term-vi" lang="vi">
            <MathText text={t.vi} />
          </dd>
          {t.note && (
            <dd className="term-note">
              <MathText text={t.note} />
            </dd>
          )}
          <dd className="term-lesson">
            {t.courseTitle}: <Link to={`/${t.course}/${t.slug}`}>{t.lessonTitle}</Link>
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default function DictionaryPage() {
  // The search lives in the URL too, so Back from a lesson returns to the same results. The input keeps its own state:
  // router updates arrive late, which would break typing Vietnamese with an input method.
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [course, setCourse] = useState(params.get('course') ?? '')
  const update = (q: string, c: string) => {
    setQuery(q)
    setCourse(c)
    setParams({ ...(q && { q }), ...(c && { course: c }) }, { replace: true })
  }
  const found = searchTerms(terms, query, course)
  const searching = foldText(query) !== ''
  return (
    <main className="dictionary">
      <h1>English–Vietnamese dictionary</h1>
      <p className="muted">The terms your lessons use, with their Vietnamese names. Search in either language; Vietnamese accents are optional.</p>
      <div className="dictionary-controls">
        <input type="search" aria-label="Search terms" placeholder="eigenvalue, đạo hàm, dao ham…" value={query} onChange={(e) => update(e.target.value, course)} autoComplete="off" spellCheck={false} />
        <div className="modes" role="group" aria-label="Course">
          {[{ id: '', title: 'All' }, ...courses].map((c) => (
            <button key={c.id} aria-pressed={course === c.id} onClick={() => update(query, c.id)}>
              {c.title}
            </button>
          ))}
        </div>
      </div>
      <p className="dictionary-count" role="status">
        {found.length === 0 ? 'No terms match. Try a shorter word, or the other language.' : `${found.length} ${found.length === 1 ? 'term' : 'terms'}`}
      </p>
      {searching ? (
        found.length > 0 && <TermList list={found} />
      ) : (
        groupByLetter(found).map((g) => (
          <section key={g.letter} aria-labelledby={`letter-${g.letter}`}>
            <h2 id={`letter-${g.letter}`}>{g.letter}</h2>
            <TermList list={g.terms} />
          </section>
        ))
      )}
    </main>
  )
}
