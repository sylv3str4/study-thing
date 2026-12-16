import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { nextStatus, ProgressContext, type Status } from '../lib/progress'

type User = { id: string; email?: string }

export default function ProgressProvider({ client = supabase, children }: { client?: SupabaseClient | null; children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [statuses, setStatuses] = useState<Map<string, Status>>(new Map())
  const [error, setError] = useState<string | null>(null)
  const statusesRef = useRef(statuses)
  statusesRef.current = statuses

  useEffect(() => {
    if (!client) return
    let active = true
    const apply = async (u: User | null) => {
      if (!active) return
      setUser(u)
      if (!u) return setStatuses(new Map())
      const { data, error } = await client.from('progress').select('item_id, status')
      if (!active) return
      if (error) return setError(`Could not load progress: ${error.message}`)
      setStatuses(new Map((data ?? []).map((r) => [r.item_id as string, r.status as Status])))
    }
    void client.auth.getSession().then(({ data }) => apply(data.session?.user ?? null))
    const { data } = client.auth.onAuthStateChange((_event, session) => void apply(session?.user ?? null))
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [client])

  const save = useCallback(
    async (itemId: string, status: Status) => {
      if (!client || !user) return
      const prev = statusesRef.current.get(itemId)
      const next = nextStatus(prev, status)
      if (next === prev) return
      setStatuses((m) => new Map(m).set(itemId, next))
      const { error } = await client.from('progress').upsert({ item_id: itemId, status: next, updated_at: new Date().toISOString() })
      if (error) setError(`Progress not saved: ${error.message}`)
    },
    [client, user],
  )

  return (
    <ProgressContext.Provider value={{ statuses, save, user }}>
      {error && (
        <div role="alert" className="toast">
          {error} <button onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}
      {children}
    </ProgressContext.Provider>
  )
}
