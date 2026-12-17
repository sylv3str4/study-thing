import { createContext } from 'react'

export type PracticeValue =
  | { mode: 'timed'; onCheck: (id: string, ok: boolean) => void }
  | {
      mode: 'exam'
      submitted: boolean
      answers: Record<string, string>
      setAnswer: (id: string, value: string) => void
      selfMarks: Record<string, boolean>
      setSelfMark: (id: string, ok: boolean) => void
    }

/** How a <Problem> behaves on a practice page. null (the default) is a lesson. */
export const PracticeContext = createContext<PracticeValue | null>(null)
