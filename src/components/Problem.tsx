import { Children, isValidElement, useId, useMemo, useState, type ReactNode } from 'react'
import { checkAnswer, math, type AnswerType } from '../lib/checkAnswer'
import { useProgressContext } from '../lib/progress'
import Tex from './Tex'

type Props = {
  id: string
  answer?: string
  type?: AnswerType | 'self'
  solution?: ReactNode
  children?: ReactNode
}

function preview(input: string): string | null {
  try {
    return input.trim() ? math.parse(input).toTex() : null
  } catch {
    return null
  }
}

/** Worked solution, written as a child of <Problem> so it gets normal markdown and LaTeX. */
export function Solution({ children }: { children?: ReactNode }) {
  return <>{children}</>
}

export default function Problem({ id, answer = '', type = 'expr', solution: solutionProp, children }: Props) {
  const all = Children.toArray(children)
  const solutionChild = all.find((c) => isValidElement(c) && c.type === Solution)
  const body = all.filter((c) => c !== solutionChild)
  const solution = solutionChild ?? solutionProp
  const { statuses, save } = useProgressContext()
  const inputId = useId()
  const [input, setInput] = useState('')
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const tex = useMemo(() => preview(input), [input])
  const solved = statuses.get(id) === 'correct'

  function check() {
    if (type === 'self') return
    const r = checkAnswer(input, answer, type)
    setResult(r)
    setAttempt((n) => n + 1)
    if (!r.error) void save(id, r.ok ? 'correct' : 'attempted')
  }

  return (
    <section className="problem" aria-labelledby={`${inputId}-title`}>
      <header id={`${inputId}-title`} className="problem-title">
        Problem {solved && <span className="solved" aria-label="Solved">✓</span>}
        {statuses.get(id) === 'attempted' && <span className="tried">Tried, not solved yet</span>}
      </header>
      <div>{body}</div>
      {type !== 'self' && (
        <form
          className="answer"
          onSubmit={(e) => {
            e.preventDefault()
            check()
          }}
        >
          <label htmlFor={inputId}>Your answer</label>
          <input
            id={inputId}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setResult(null)
            }}
            autoComplete="off"
            spellCheck={false}
            placeholder={type === 'matrix' ? '[1,2;3,4]' : type === 'vector' ? '[1,2]' : type === 'number' ? '3/4' : '2x cos(x^2)'}
          />
          <button type="submit">Check</button>
          {tex && (
            <span className="preview" aria-hidden="true">
              <Tex tex={tex} />
            </span>
          )}
        </form>
      )}
      <div role="status" aria-live="polite" className="result">
        {/* keyed by attempt so a repeated identical result still replays its fade: the check visibly ran */}
        {result && (
          <span key={attempt} className={result.error ? "err" : result.ok ? "ok" : "bad"}>
            {result.error ?? (result.ok ? "Correct ✓" : "Not quite. Try again.")}
          </span>
        )}
      </div>
      {solution != null && (
        <div className="solution-row">
          <button type="button" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>
            {showSolution ? 'Hide solution' : 'Show solution'}
          </button>
          {showSolution && <div className="solution">{solution}</div>}
          {type === 'self' && showSolution && !solved && (
            <button type="button" onClick={() => void save(id, 'correct')}>
              I got it
            </button>
          )}
        </div>
      )}
    </section>
  )
}
