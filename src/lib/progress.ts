import { createContext, useContext } from 'react'

export type Status = 'attempted' | 'correct' | 'done'
export type ProgressValue = {
  statuses: Map<string, Status>
  save: (itemId: string, status: Status) => Promise<void>
  user: { email?: string } | null
}

export const ProgressContext = createContext<ProgressValue>({ statuses: new Map(), save: async () => {}, user: null })
export const useProgressContext = () => useContext(ProgressContext)
