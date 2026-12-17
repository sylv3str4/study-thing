import { Children, isValidElement, useContext, useId, useMemo, useState, type ReactNode } from 'react'
import { checkAnswer, math, type AnswerType } from '../lib/checkAnswer'
import { useProgressContext } from '../lib/progress'
import { SOLVED_EVENT } from '../lib/events'
import { PracticeContext } from '../lib/practiceContext'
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

/** The answer format, shown under every box: examples of the syntax, never values that could pass for an answer. */
const FORMAT: Record<AnswerType, string> = {
  number: 'A number or expression: 3/4, 0.75, sqrt(2), pi/3, e^2.',
  expr: 'An expression in x: 2x cos(x^2), sqrt(x), e^x, ln(x).',
  vector: 'Put entries in brackets: [1, -2] or [1/2, sqrt(3)].',
  matrix: 'Rows in brackets, separated by ; like [1, 2; 3, 4].',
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
  const practice = useContext(PracticeContext)
  // An exam keeps answers in the exam (saved as typed) and reveals nothing until it is submitted.
  const exam = practice?.mode === 'exam' ? practice : null
  const sealed = exam != null && !exam.submitted
  const inputId = useId()
  const [ownInput, setOwnInput] = useState('')
  const input = exam ? (exam.answers[id] ?? '') : ownInput
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const tex = useMemo(() => preview(input), [input])
  const solved = statuses.get(id) === 'correct'

  function check() {
    if (type === 'self' || exam) return
    const r = checkAnswer(input, answer, type)
    setResult(r)
    setAttempt((n) => n + 1)
    if (!r.error) {
      void save(id, r.ok ? 'correct' : 'attempted')
      if (practice?.mode === 'timed') practice.onCheck(id, r.ok)
    }
    // only a solve the reader just made (not progress loading in) gets the outline and lesson-close flourishes
    if (r.ok && !solved) document.dispatchEvent(new CustomEvent(SOLVED_EVENT, { detail: id }))
  }

  // a submitted exam shows its verdict from the saved answer; lessons and timed sets show the last check
  const verdict =
    exam?.submitted && type !== 'self'
      ? !input.trim()
        ? { key: 'blank', cls: 'bad', text: 'No answer' }
        : checkAnswer(input, answer, type).ok
          ? { key: 'ok', cls: 'ok', text: 'Correct ✓' }
          : { key: 'bad', cls: 'bad', text: 'Not correct' }
      : !exam && result
        ? { key: attempt, cls: result.error ? 'err' : result.ok ? 'ok' : 'bad', text: result.error ?? (result.ok ? 'Correct ✓' : 'Not quite. Try again.') }
        : null
  const selfMark = exam?.selfMarks[id]

  return (
    <section className="problem" aria-labelledby={`${inputId}-title`} data-problem-id={id} tabIndex={-1}>
      <header id={`${inputId}-title`} className="problem-title">
        Problem {!exam && solved && <span className="solved" aria-label="Solved">✓</span>}
        {!exam && statuses.get(id) === 'attempted' && <span className="tried">Tried, not solved yet</span>}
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
            readOnly={exam?.submitted}
            onChange={(e) => {
              if (exam) exam.setAnswer(id, e.target.value)
              else setOwnInput(e.target.value)
              setResult(null)
            }}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={`${inputId}-format`}
          />
          {!exam && <button type="submit">Check</button>}
          <p id={`${inputId}-format`} className="format">
            {FORMAT[type]}
          </p>
          {tex && (
            <span className="preview" aria-hidden="true">
              <Tex tex={tex} />
            </span>
          )}
        </form>
      )}
      {sealed && type === 'self' && <p className="format">You'll mark this one yourself after submitting.</p>}
      <div role="status" aria-live="polite" className="result">
        {/* keyed by attempt so a repeated identical result still replays its fade: the check visibly ran */}
        {verdict && (
          <span key={verdict.key} className={verdict.cls}>
            {verdict.text}
          </span>
        )}
      </div>
      {solution != null && !sealed && (
        <div className="solution-row">
          <button type="button" data-action="solution" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>
            {showSolution ? 'Hide solution' : 'Show solution'}
          </button>
          {showSolution && <div className="solution">{solution}</div>}
          {type === 'self' && !exam && showSolution && !solved && (
            <button type="button" onClick={() => void save(id, 'correct')}>
              I got it
            </button>
          )}
        </div>
      )}
      {type === 'self' && exam?.submitted && (
        <div className="self-mark" role="group" aria-label="Mark your answer">
          <button type="button" aria-pressed={selfMark === true} onClick={() => exam.setSelfMark(id, true)}>
            I got it
          </button>
          <button type="button" aria-pressed={selfMark === false} onClick={() => exam.setSelfMark(id, false)}>
            I didn't
          </button>
        </div>
      )}
    </section>
  )
}
