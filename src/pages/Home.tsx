import { Link } from 'react-router-dom'
import { allLessons, courses, type Course } from '../lib/content'
import { summarize, useProgressContext, type Status } from '../lib/progress'
import { connectionPairs } from './ConnectionsPage'

const BLURBS: Record<Course['id'], string> = {
  calc1: 'Limits, derivatives and integrals, through to sequences and Taylor series.',
  linalg: 'Vectors and matrices, least-squares, eigenvalues, the SVD and PCA.',
}

const pairCount = connectionPairs(allLessons, 'calc1').length

function nextLesson(statuses: Map<string, Status>, c: Course) {
  return c.lessons.find((l) => statuses.get(`lesson:${c.id}/${l.slug}`) !== 'done') ?? c.lessons[0]
}

export default function Home() {
  const { statuses, user } = useProgressContext()
  return (
    <main className="home">
      <h1>Courses</h1>
      <div className="course-grid">
        {courses.map((c) => {
          const s = summarize(statuses, c)
          const next = nextLesson(statuses, c)
          const units = [...new Set(c.lessons.map((l) => l.unit).filter(Boolean))]
          const started = s.lessonsDone > 0
          const titleId = `course-${c.id}`
          return (
            <article key={c.id} className="course-card" aria-labelledby={titleId}>
              <h2 id={titleId}>
                <Link to={`/${c.id}`}>{c.title}</Link>
              </h2>
              <p className="blurb">{BLURBS[c.id]}</p>
              <p className="meta">
                {units.length} units · {c.lessons.length} lessons · {s.problemsTotal} problems
              </p>
              {(user || started || s.problemsCorrect > 0) && (
                <div className="progress">
                  <div
                    role="progressbar"
                    aria-label={`${c.title} lessons done`}
                    aria-valuemin={0}
                    aria-valuemax={s.lessonsTotal}
                    aria-valuenow={s.lessonsDone}
                    className="bar"
                  >
                    <span style={{ width: `${(100 * s.lessonsDone) / s.lessonsTotal}%` }} />
                  </div>
                  <span className="meta">
                    {`${s.lessonsDone} / ${s.lessonsTotal} lessons`} · {`${s.problemsCorrect} / ${s.problemsTotal} problems`}
                  </span>
                </div>
              )}
              <Link className="cta" to={`/${c.id}/${next.slug}`}>
                <span>{started ? 'Continue' : 'Start'}</span>
                <span className="cta-lesson">{next.title}</span>
              </Link>
            </article>
          )
        })}
      </div>
      <Link className="connections-strip" to="/connections">
        <span aria-hidden="true">⇄</span> {pairCount} linked lesson pairs: see where Calculus ideas return in Linear Algebra
      </Link>
    </main>
  )
}
