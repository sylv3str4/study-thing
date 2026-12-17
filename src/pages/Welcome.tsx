import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Tex from '../components/Tex'
import TangentLineSim from '../sims/calc/TangentLine'
import { resettable } from '../sims/Slider'

import { supabaseConfigured } from '../lib/supabase'
import { WELCOMED_KEY } from '../lib/welcome'
import { ConnectionsStrip, CourseCards } from './Home'

const TangentLine = resettable(TangentLineSim)

const STEPS = [
  {
    title: 'Read',
    text: 'Short sections set like a good textbook, with the math typeset properly.',
    tex: String.raw`\displaystyle f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}`,
  },
  {
    title: 'Play',
    text: 'A live plot sits next to each idea. Drag a point or a slider and watch the numbers follow.',
    tex: String.raw`A\mathbf{x} = \lambda \mathbf{x}`,
  },
  {
    title: 'Check',
    text: 'Type an answer like 2x or [1, -2] and find out at once. A worked solution is one tap away.',
    tex: String.raw`\textstyle\int_0^1 x^2\,dx = \tfrac{1}{3}\ \checkmark`,
  },
]

// A button, not an #courses link: a hash change is a POP navigation, which ScrollManager answers by scrolling to the top.
function toCourses() {
  const heading = document.getElementById('courses-title')
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  heading?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  heading?.focus({ preventScroll: true })
}

export default function Welcome() {
  useEffect(() => {
    try {
      localStorage.setItem(WELCOMED_KEY, '1')
    } catch {
      // storage blocked: hasSeenWelcome already treats that as seen
    }
  }, [])

  return (
    <main className="welcome">
      <section className="hero" aria-labelledby="welcome-title">
        <div className="hero-text">
          <h1 id="welcome-title">Math you can move.</h1>
          <p className="lead">
            Two university courses as lessons you read, drag and check. Every idea comes with a plot you can push around, and every
            problem tells you right away whether you have it.
          </p>
          <div className="hero-actions">
            <button type="button" className="button-primary" onClick={toCourses}>
              Choose a course
            </button>
            <Link to="/">Skip to my courses</Link>
          </div>
        </div>
        <div className="hero-demo">
          <TangentLine fn="x^2 - 2" x0={1} mode="trace" />
          <p className="demo-note">Drag the point on the x-axis. The green line is the tangent; the purple curve traces its slope.</p>
        </div>
      </section>

      <section className="welcome-section" aria-labelledby="how-title">
        <h2 id="how-title">How a lesson works</h2>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <div className="step-tex" aria-hidden="true">
                <Tex tex={s.tex} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="welcome-section" aria-labelledby="linked-title">
        <h2 id="linked-title">The two courses keep meeting</h2>
        <p className="section-lead">
          The derivative is a linear map; least-squares is calculus on vectors. Lessons that share an idea link to each other, so you can
          cross over when it helps.
        </p>
        <ConnectionsStrip headingLevel={3} />
      </section>

      <section className="welcome-section" id="courses" aria-labelledby="courses-title">
        <h2 id="courses-title" tabIndex={-1}>
          Pick a course to start
        </h2>
        <p className="section-lead">
          Lessons go in order, but nothing is locked.{' '}
          {supabaseConfigured ? (
            <>
              Progress saves in this browser; <Link to="/login">log in</Link> to sync it across devices.
            </>
          ) : (
            'Progress saves in this browser.'
          )}
        </p>
        <CourseCards headingLevel={3} />
      </section>
    </main>
  )
}
