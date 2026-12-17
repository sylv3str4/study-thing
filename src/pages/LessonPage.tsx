import { Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { courses, getLesson } from '../lib/content'
import { NotFound } from '../App'
import LoadError from '../components/LoadError'
import Loading from '../components/Loading'
import { useProgressContext } from '../lib/progress'
import { ConnectionsPanel } from '../components/Connection'
import LessonOutline from '../components/LessonOutline'
import LessonShortcuts from '../components/LessonShortcuts'
import { SOLVED_EVENT } from '../lib/events'

export default function LessonPage() {
  const { course = '', slug = '' } = useParams()
  const { statuses, save } = useProgressContext()
  // set when the reader solves something on this visit, so the closing mark animates for a fresh finish only
  const [solvedHere, setSolvedHere] = useState(false)
  useEffect(() => {
    setSolvedHere(false)
    const on = () => setSolvedHere(true)
    document.addEventListener(SOLVED_EVENT, on)
    return () => document.removeEventListener(SOLVED_EVENT, on)
  }, [course, slug])
  const lesson = getLesson(course, slug)
  if (!lesson) return <NotFound />
  const lessons = courses.find((c) => c.id === course)!.lessons
  const i = lessons.indexOf(lesson)
  const prev = lessons[i - 1]
  const next = lessons[i + 1]
  const { Component } = lesson
  const solved = lesson.problemIds.filter((id) => statuses.get(id) === 'correct').length
  const total = lesson.problemIds.length
  const allSolved = total > 0 && solved === total
  const done = statuses.get(`lesson:${course}/${slug}`) === 'done'
  const markDone = () => void save(`lesson:${course}/${slug}`, 'done')
  const tally = lesson.problemIds.length > 0 && (
    <span className="lesson-tally">{`${lesson.problemIds.length} problems · ${solved} solved`}</span>
  )
  return (
    <main className="lesson">
      <nav className="crumbs">
        <Link to={`/${course}`}>← {courses.find((c) => c.id === course)!.title}</Link>
        {lesson.week != null && <span className="badge">Week {lesson.week}</span>}
        {tally}
        {lesson.problemIds.length > 0 && <LessonShortcuts />}
      </nav>
      {/* Everything below the crumbs waits for the lesson body, so nothing is pushed down when it arrives. The
          fallback is the lesson's own first line (its h1 is the frontmatter title), at the same place, plus the top loading bar. */}
      <LoadError key={`${course}/${slug}`}>
      <Suspense
        fallback={
          <>
            <Loading />
            <article>
              <h1>{lesson.title}</h1>
            </article>
          </>
        }
      >
      <LessonOutline key={`${course}/${slug}`} />
      <article>
        <Component />
      </article>
      {/* live, so finishing the last problem is announced even when this block is off screen */}
      <div aria-live="polite">
        {allSolved ? (
          <section className={solvedHere ? 'lesson-close fresh' : 'lesson-close'} aria-label="Lesson complete">
            <span className="qed" aria-hidden="true" />
            <p>{total === 1 ? 'Problem solved.' : `All ${total} problems solved.`}</p>
            <div className="lesson-close-actions">
              {done ? <span className="ok">Lesson done ✓</span> : <button className="button-primary" onClick={markDone}>Mark lesson done</button>}
              {next && <Link to={`/${course}/${next.slug}`}>Next: {next.title} →</Link>}
            </div>
          </section>
        ) : (
          <p className="lesson-done">
            {tally}
            {done ? <span className="ok">Lesson done ✓</span> : <button onClick={markDone}>Mark lesson done</button>}
          </p>
        )}
      </div>
      <ConnectionsPanel lesson={lesson} />
      <nav className="prevnext">
        {prev ? <Link to={`/${course}/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next && <Link to={`/${course}/${next.slug}`}>{next.title} →</Link>}
      </nav>
      </Suspense>
      </LoadError>
    </main>
  )
}
