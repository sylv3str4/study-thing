import { Link } from 'react-router-dom'
import MathText from '../components/MathText'
import Tex from '../components/Tex'
import { allLessons, COURSE_FORMULAS, courses, type Course } from '../lib/content'
import { summarize, useProgressContext, type Status } from '../lib/progress'
import { connectionPairs } from './ConnectionsPage'
import LinkIcon from '../components/LinkIcon'

const BLURBS: Record<Course['id'], string> = {
  calc1: 'Limits, derivatives and integrals, through to sequences and Taylor series.',
  linalg: 'Vectors and matrices, least-squares, eigenvalues, the SVD and PCA.',
}

const pairs = connectionPairs(allLessons, 'calc1')
const pairCount = pairs.length
// The pair the home page shows as a sample: the FTC one if present (the course's emblem result), else the first.
const featuredPair = pairs.find(([c]) => c.slug === '12-ftc') ?? pairs[0]
const featured = featuredPair && {
  calc: featuredPair[0],
  linalg: featuredPair[1],
  why: featuredPair[0].connectionNotes[`${featuredPair[1].course}/${featuredPair[1].slug}`],
}

function nextLesson(statuses: Map<string, Status>, c: Course) {
  return c.lessons.find((l) => statuses.get(`lesson:${c.id}/${l.slug}`) !== 'done') ?? c.lessons[0]
}

export default function Home() {
  return (
    <main className="home">
      <div className="home-head">
        <h1>Courses</h1>
        <Link to="/welcome" className="tour-link">
          New here? See how it works
        </Link>
      </div>
      <CourseCards />
      <ConnectionsStrip />
    </main>
  )
}

/** One card per course: emblem, blurb, progress once there is any, and a link into the next lesson. */
export function CourseCards({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const { statuses, user } = useProgressContext()
  const H = `h${headingLevel}` as const
  return (
    <div className="course-grid">
      {courses.map((c) => {
        const s = summarize(statuses, c)
        const next = nextLesson(statuses, c)
        const units = [...new Set(c.lessons.map((l) => l.unit).filter(Boolean))]
        const started = s.lessonsDone > 0
        const titleId = `course-${c.id}`
        return (
          <article key={c.id} className="course-card" aria-labelledby={titleId}>
            {COURSE_FORMULAS[c.id] && (
              <div className="emblem" aria-hidden="true">
                <Tex tex={COURSE_FORMULAS[c.id]} display />
              </div>
            )}
            <H id={titleId}>
              <Link to={`/${c.id}`}>{c.title}</Link>
            </H>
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
  )
}

/** The cross-course link count plus one sample pair, with the reason they connect. */
export function ConnectionsStrip({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const
  return (
    <section className="connections-strip" aria-labelledby="conn-title">
      <H id="conn-title">
        <Link to="/connections">
          <LinkIcon /> {pairCount} linked lesson pairs →
        </Link>
      </H>
      {featured && (
        <p>
          <Link to={`/${featured.calc.course}/${featured.calc.slug}`}>{featured.calc.title}</Link>
          {' '}
          <LinkIcon />{' '}
          <Link to={`/${featured.linalg.course}/${featured.linalg.slug}`}>{featured.linalg.title}</Link>
          {featured.why && (
            <>
              <br />
              <span className="why">
                <MathText text={featured.why} />
              </span>
            </>
          )}
        </p>
      )}
    </section>
  )
}
