import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Home from './pages/Home'
import CoursePage from './pages/CoursePage'
import LessonPage from './pages/LessonPage'
import Mark from './components/Mark'
import Loading from './components/Loading'
import ThemeToggle from './components/ThemeToggle'
import { hasSeenWelcome } from './lib/welcome'
import ProgressProvider from './components/ProgressProvider'
import { useProgressContext } from './lib/progress'
import { loadSupabase, supabaseConfigured } from './lib/supabase'
import { courses, getLesson } from './lib/content'

// Pages with a sim (mathjs, mafs) or login load on first visit, so the course list paints without them. Lesson pages
// stay eager for their title; their sims and problems load with the lesson body (lib/content.ts).
const Welcome = lazy(() => import('./pages/Welcome'))
const ConnectionsPage = lazy(() => import('./pages/ConnectionsPage'))
const DictionaryPage = lazy(() => import('./pages/DictionaryPage'))
const Login = lazy(() => import('./components/Login'))

export function NotFound() {
  return (
    <main>
      <h1>Not found</h1>
      <Link to="/">Back to courses</Link>
    </main>
  )
}

// A first visit with nothing saved gets the welcome tour; it marks itself seen, so this happens once per browser.
function HomeOrWelcome() {
  const { statuses, user } = useProgressContext()
  return !user && statuses.size === 0 && !hasSeenWelcome() ? <Navigate to="/welcome" replace /> : <Home />
}

function TopBar() {
  const { user } = useProgressContext()
  return (
    <header className="topbar">
      <nav className="topnav">
        <Link to="/" className="home-link">
          <Mark />
          Study
        </Link>{' '}
        <Link to="/connections">Connections</Link> <Link to="/dictionary">Dictionary</Link>
      </nav>
      <div className="topbar-end">
        {supabaseConfigured &&
          (user ? (
            <span>
              {user.email} <button onClick={() => void loadSupabase().then((c) => c?.auth.signOut())}>Log out</button>
            </span>
          ) : (
            <Link to="/login">Log in to sync progress</Link>
          ))}
        <ThemeToggle />
      </div>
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
    document.title = lesson ? `${lesson.title} · ${course!.title}` : course ? `${course.title} · Study` : pathname === '/connections' ? 'Connections · Study' : pathname === '/dictionary' ? 'Dictionary · Study' : pathname === '/welcome' ? 'Welcome · Study' : 'Study'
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
    // The reader scrolling while a slow page still loads wins: stop pulling them back to the saved spot.
    const inputs = ['wheel', 'touchstart', 'keydown', 'mousedown']
    const stop = () => cancelAnimationFrame(frame)
    for (const ev of inputs) window.addEventListener(ev, stop, { passive: true, once: true })
    go()
    return () => {
      cancelAnimationFrame(frame)
      for (const ev of inputs) window.removeEventListener(ev, stop)
    }
  }, [key, navType])
  return null
}

export default function App() {
  // Fetch the sims and answer checker while the reader looks at the course list, so opening a lesson does not wait.
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500))
    idle(() => void import('./components/mdxComponents').catch(() => {}))
  }, [])
  return (
    <ProgressProvider>
      <ScrollManager />
      <PageTitle />
      <TopBar />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<HomeOrWelcome />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/connections" element={<ConnectionsPage />} />
          <Route path="/dictionary" element={<DictionaryPage />} />
          <Route path="/:course" element={<CoursePage />} />
          <Route path="/:course/:slug" element={<LessonPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ProgressProvider>
  )
}
