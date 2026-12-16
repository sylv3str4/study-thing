import { Link } from 'react-router-dom'
import { courses } from '../lib/content'
import { summarize, useProgressContext } from '../lib/progress'

export default function Home() {
  const { statuses, user } = useProgressContext()
  return (
    <main>
      <h1>Courses</h1>
      <ul className="cards">
        {courses.map((c) => {
          const s = summarize(statuses, c)
          return (
            <li key={c.id}>
              <Link to={`/${c.id}`}>{c.title}</Link>
              <span className="muted">
                {' · '}
                {user
                  ? `${s.problemsCorrect} / ${s.problemsTotal} problems · ${s.lessonsDone} / ${s.lessonsTotal} lessons`
                  : `${c.lessons.length} lessons`}
              </span>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
