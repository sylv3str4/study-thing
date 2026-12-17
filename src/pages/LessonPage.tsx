import { Suspense } from 'react'
import { MDXProvider } from '@mdx-js/react'
import { Link, useParams } from 'react-router-dom'
import { courses, getLesson } from '../lib/content'
import { NotFound } from '../App'
import LoadError from '../components/LoadError'
import { mdxComponents } from '../components/mdxComponents'
import { useProgressContext } from '../lib/progress'
import { ConnectionsPanel } from '../components/Connection'

export default function LessonPage() {
  const { course = '', slug = '' } = useParams()
  const { statuses, save } = useProgressContext()
  const lesson = getLesson(course, slug)
  if (!lesson) return <NotFound />
  const lessons = courses.find((c) => c.id === course)!.lessons
  const i = lessons.indexOf(lesson)
  const prev = lessons[i - 1]
  const next = lessons[i + 1]
  const { Component } = lesson
  const solved = lesson.problemIds.filter((id) => statuses.get(id) === 'correct').length
  const tally = lesson.problemIds.length > 0 && (
    <span className="lesson-tally">{`${lesson.problemIds.length} problems · ${solved} solved`}</span>
  )
  return (
    <main className="lesson">
      <nav className="crumbs">
        <Link to={`/${course}`}>← {courses.find((c) => c.id === course)!.title}</Link>
        {lesson.week != null && <span className="badge">Week {lesson.week}</span>}
        {tally}
      </nav>
      {/* Everything below the crumbs waits for the lesson body, so nothing is pushed down when it arrives. The
          fallback is the lesson's own first line (its h1 is the frontmatter title), at the same place. */}
      <LoadError key={`${course}/${slug}`}>
      <Suspense
        fallback={
          <article>
            <h1>{lesson.title}</h1>
          </article>
        }
      >
      <article>
        <MDXProvider components={mdxComponents}>
          <Component />
        </MDXProvider>
      </article>
      <p className="lesson-done">
        {tally}
        {statuses.get(`lesson:${course}/${slug}`) === 'done' ? (
          <span className="ok">Lesson done ✓</span>
        ) : (
          <button onClick={() => void save(`lesson:${course}/${slug}`, 'done')}>Mark lesson done</button>
        )}
      </p>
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
