import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import CoursePage from './pages/CoursePage'
import LessonPage from './pages/LessonPage'
import ConnectionsPage from './pages/ConnectionsPage'
import Login from './components/Login'
import ProgressProvider from './components/ProgressProvider'
import { useProgressContext } from './lib/progress'
import { supabase } from './lib/supabase'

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
          <Link to="/login">Log in to save progress</Link>
        ))}
    </header>
  )
}

// BrowserRouter keeps the old scroll position; a new lesson should open at its top.
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <ProgressProvider>
      <ScrollToTop />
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
