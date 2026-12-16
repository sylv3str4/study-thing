import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import CoursePage from './pages/CoursePage'
import LessonPage from './pages/LessonPage'

export function NotFound() {
  return (
    <main>
      <h1>Not found</h1>
      <Link to="/">Back to courses</Link>
    </main>
  )
}

export default function App() {
  return (
    <>
      <header className="topbar">
        <Link to="/">Study</Link>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/:course" element={<CoursePage />} />
        <Route path="/:course/:slug" element={<LessonPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
