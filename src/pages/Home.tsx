import { Link } from 'react-router-dom'
import { courses } from '../lib/content'

export default function Home() {
  return (
    <main>
      <h1>Courses</h1>
      <ul className="cards">
        {courses.map((c) => (
          <li key={c.id}>
            <Link to={`/${c.id}`}>{c.title}</Link>
            <span className="muted"> · {c.lessons.length} lessons</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
