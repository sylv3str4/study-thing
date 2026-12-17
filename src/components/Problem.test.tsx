import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import Problem, { Solution } from './Problem'
import { ProgressContext, type ProgressValue } from '../lib/progress'
import { PracticeContext, type PracticeValue } from '../lib/practiceContext'

function setup(ui: React.ReactNode, statuses = new Map()) {
  const save = vi.fn(async () => {})
  const value: ProgressValue = { statuses, save, user: null }
  render(<ProgressContext.Provider value={value}>{ui}</ProgressContext.Provider>)
  return { save, user: userEvent.setup() }
}

test('checks answers and saves status', async () => {
  const { save, user } = setup(<Problem id="p1" answer="4" type="number">Q</Problem>)
  const input = screen.getByLabelText('Your answer')
  await user.type(input, '2+2')
  await user.click(screen.getByRole('button', { name: 'Check' }))
  expect(screen.getByText(/Correct/)).toBeInTheDocument()
  expect(save).toHaveBeenCalledWith('p1', 'correct')

  await user.clear(input)
  await user.type(input, '5')
  await user.click(screen.getByRole('button', { name: 'Check' }))
  expect(screen.getByText(/Not quite/)).toBeInTheDocument()
  expect(save).toHaveBeenLastCalledWith('p1', 'attempted')

  await user.clear(input)
  await user.type(input, '2*(')
  await user.click(screen.getByRole('button', { name: 'Check' }))
  expect(screen.getByRole('status')).toHaveTextContent(/./)
  expect(screen.queryByText(/Correct|Not quite/)).toBeNull()
})

test('reveals solution', async () => {
  const { user } = setup(<Problem id="p2" answer="1" type="number" solution="Because.">Q</Problem>)
  expect(screen.queryByText('Because.')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Show solution' }))
  expect(screen.getByText('Because.')).toBeInTheDocument()
})

test('self-check problems have no input and save correct on "I got it"', async () => {
  const { save, user } = setup(<Problem id="p3" type="self" solution="Proof.">Prove it</Problem>)
  expect(screen.queryByLabelText('Your answer')).toBeNull()
  expect(screen.queryByRole('button', { name: 'I got it' })).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Show solution' }))
  await user.click(screen.getByRole('button', { name: 'I got it' }))
  expect(save).toHaveBeenCalledWith('p3', 'correct')
})

test('shows a solved badge from saved status', () => {
  setup(<Problem id="p4" answer="1" type="number">Q</Problem>, new Map([['p4', 'correct']]))
  expect(screen.getByLabelText('Solved')).toBeInTheDocument()
})

test('a <Solution> child is hidden until revealed', async () => {
  const { user } = setup(
    <Problem id="p5" answer="1" type="number">
      Question text
      <Solution>Hidden steps</Solution>
    </Problem>,
  )
  expect(screen.getByText('Question text')).toBeInTheDocument()
  expect(screen.queryByText('Hidden steps')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Show solution' }))
  expect(screen.getByText('Hidden steps')).toBeInTheDocument()
})

test('editing the answer clears the old result', async () => {
  const { user } = setup(<Problem id="p3" answer="4" type="number">Q</Problem>)
  const input = screen.getByLabelText('Your answer')
  await user.type(input, '4')
  await user.click(screen.getByRole('button', { name: 'Check' }))
  expect(screen.getByText(/Correct/)).toBeInTheDocument()
  await user.type(input, '1')
  expect(screen.queryByText(/Correct/)).toBeNull()
})

test('solution can be hidden again', async () => {
  const { user } = setup(<Problem id="p4" answer="1" type="number" solution="Because.">Q</Problem>)
  const toggle = screen.getByRole('button', { name: 'Show solution' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await user.click(toggle)
  expect(screen.getByText('Because.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Hide solution' }))
  expect(screen.queryByText('Because.')).toBeNull()
})

test('a problem tried but not solved says so on a revisit', () => {
  setup(<Problem id="p1" answer="4" type="number">Q</Problem>, new Map([['p1', 'attempted']]))
  expect(screen.getByText('Tried, not solved yet')).toBeInTheDocument()
})

test('the answer box explains its format, tied to the input for screen readers', () => {
  setup(<Problem id="p1" answer="[1,2]" type="vector">Q</Problem>)
  const input = screen.getByLabelText('Your answer')
  expect(input).toHaveAccessibleDescription(/Put entries in brackets: \[1, -2\]/)
  expect(input).not.toHaveAttribute('placeholder')
})

describe('in practice', () => {
  const exam = (over: Partial<Extract<PracticeValue, { mode: 'exam' }>> = {}): PracticeValue => ({
    mode: 'exam', submitted: false, answers: {}, selfMarks: {}, setAnswer: vi.fn(), setSelfMark: vi.fn(), ...over,
  })
  const inPractice = (practice: PracticeValue, ui: React.ReactNode) => <PracticeContext.Provider value={practice}>{ui}</PracticeContext.Provider>

  test('an exam before submit takes the answer but checks and reveals nothing', async () => {
    const practice = exam()
    const { save, user } = setup(inPractice(practice, <Problem id="p" answer="2*2" type="number">Q<Solution>S</Solution></Problem>))
    await user.type(screen.getByLabelText('Your answer'), '4{Enter}')
    expect(practice.mode === 'exam' && practice.setAnswer).toHaveBeenLastCalledWith('p', '4')
    expect(screen.getByRole('status').textContent).toBe('')
    expect(save).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Show solution' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Check' })).toBeNull()
  })

  test('a submitted exam shows the verdict and the solution, read-only', () => {
    setup(inPractice(exam({ submitted: true, answers: { p: '4' } }), <Problem id="p" answer="2*2" type="number">Q<Solution>S</Solution></Problem>))
    expect(screen.getByRole('status').textContent).toBe('Correct ✓')
    expect(screen.getByLabelText('Your answer')).toHaveAttribute('readonly')
    expect(screen.getByRole('button', { name: 'Show solution' })).toBeInTheDocument()
  })

  test('a submitted exam lets the reader mark a show-that question', async () => {
    const practice = exam({ submitted: true })
    const { user } = setup(inPractice(practice, <Problem id="p" type="self">Q<Solution>S</Solution></Problem>))
    await user.click(screen.getByRole('button', { name: 'I got it' }))
    expect(practice.mode === 'exam' && practice.setSelfMark).toHaveBeenCalledWith('p', true)
  })

  test('a timed problem checks as in lessons and reports the check', async () => {
    const onCheck = vi.fn()
    const { save, user } = setup(inPractice({ mode: 'timed', onCheck }, <Problem id="p" answer="2*2" type="number">Q</Problem>))
    await user.type(screen.getByLabelText('Your answer'), '4{Enter}')
    expect(onCheck).toHaveBeenCalledWith('p', true)
    expect(save).toHaveBeenCalledWith('p', 'correct')
  })
})
