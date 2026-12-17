import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Home from './pages/Home'
import CoursePage from './pages/CoursePage'
import LessonPage from './pages/LessonPage'
import ConnectionsPage from './pages/ConnectionsPage'
import Login from './components/Login'
import ProgressProvider from './components/ProgressProvider'
import { useProgressContext } from './lib/progress'
import { supabase } from './lib/supabase'
import { courses, getLesson } from './lib/content'

export function NotFound() {
  return (
    <main>
      <h1>Not found</h1>
      <Link to="/">Back to courses</Link>
    </main>
  )
}

function TopBar() {
  const { user } = useProgressContext()
  return (
    <header className="topbar">
      <nav className="topnav">
        <Link to="/">Study</Link> <Link to="/connections">Connections</Link>
      </nav>
      {supabase &&
        (user ? (
          <span>
            {user.email} <button onClick={() => void supabase!.auth.signOut()}>Log out</button>
          </span>
        ) : (
          <Link to="/login">Log in to sync progress</Link>
        ))}
    </header>
  )
}

// New pages open at the top; Back/Forward return to where the reader was. Positions are kept per history entry.
// shortcut: in memory only, so after a reload Back opens at the top; use sessionStorage if that bites.
const scrollPositions = new Map<string, number>()

/** Tab title per page, so tabs, history and bookmarks can be told apart. */
function PageTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const [courseId, slug] = pathname.split('/').filter(Boolean)
    const course = courses.find((c) => c.id === courseId)
    const lesson = course && slug ? getLesson(course.id, slug) : undefined
    document.title = lesson ? `${lesson.title} · ${course!.title}` : course ? `${course.title} · Study` : pathname === '/connections' ? 'Connections · Study' : 'Study'
  }, [pathname])
  return null
}

function ScrollManager() {
  const { key } = useLocation()
  const navType = useNavigationType()
  const current = useRef(key)
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onScroll = () => {
      scrollPositions.set(current.current, window.scrollY)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useLayoutEffect(() => {
    current.current = key
    const target = navType === 'POP' ? (scrollPositions.get(key) ?? 0) : 0
    // A lesson body may still be loading, so the page can be too short to reach the target yet: retry for ~2s.
    let tries = 0
    let frame = 0
    const go = () => {
      window.scrollTo(0, target)
      if (Math.abs(window.scrollY - target) > 1 && tries++ < 120) frame = requestAnimationFrame(go)
    }
    go()
    return () => cancelAnimationFrame(frame)
  }, [key, navType])
  return null
}

export default function App() {
  return (
    <ProgressProvider>
      <ScrollManager />
      <PageTitle />
      <TopBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/connections" element={<ConnectionsPage />} />
        <Route path="/:course" element={<CoursePage />} />
        <Route path="/:course/:slug" element={<LessonPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ProgressProvider>
  )
}
