import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { loadSupabase } from '../lib/supabase'
import { nextStatus, ProgressContext, type Status } from '../lib/progress'

type User = { id: string; email?: string }

// Logged out (or no Supabase configured), progress lives in this browser and is merged into the account on sign-in.
const LOCAL_KEY = 'study-progress'
const STATUSES = new Set<string>(['attempted', 'correct', 'done'])

function readLocal(): Map<string, Status> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '{}')
    if (!raw || typeof raw !== 'object') return new Map()
    return new Map(Object.entries(raw).filter((e): e is [string, Status] => typeof e[1] === 'string' && STATUSES.has(e[1])))
  } catch {
    return new Map()
  }
}

function writeLocal(m: Map<string, Status>) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(Object.fromEntries(m)))
  } catch {
    // storage full or blocked (private mode): progress stays in memory for this visit
  }
}

/** `client` is for tests; left out, the app's client is loaded after first paint (progress shows from this browser meanwhile). */
export default function ProgressProvider({ client: clientProp, children }: { client?: SupabaseClient | null; children: ReactNode }) {
  const [loaded, setLoaded] = useState<SupabaseClient | null>(null)
  useEffect(() => {
    if (clientProp !== undefined) return
    let live = true
    void loadSupabase().then((c) => live && setLoaded(c))
    return () => {
      live = false
    }
  }, [clientProp])
  const client = clientProp !== undefined ? clientProp : loaded
  const [user, setUser] = useState<User | null>(null)
  const [statuses, setStatuses] = useState<Map<string, Status>>(readLocal)
  const [error, setError] = useState<string | null>(null)
  const statusesRef = useRef(statuses)
  statusesRef.current = statuses

  useEffect(() => {
    if (!client) return
    let active = true
    const apply = async (u: User | null) => {
      if (!active) return
      setUser(u)
      if (!u) return setStatuses(readLocal())
      const { data, error } = await client.from('progress').select('item_id, status')
      if (!active) return
      if (error) return setError(`Could not load progress: ${error.message}`)
      const server = new Map((data ?? []).map((r) => [r.item_id as string, r.status as Status]))
      const ups = [...readLocal()]
        .map(([id, st]) => [id, nextStatus(server.get(id), st)] as const)
        .filter(([id, st]) => st !== server.get(id))
      for (const [id, st] of ups) server.set(id, st)
      setStatuses(server)
      if (ups.length) {
        const now = new Date().toISOString()
        const { error: upErr } = await client.from('progress').upsert(ups.map(([item_id, status]) => ({ item_id, status, updated_at: now })))
        if (!active) return
        // keep the local copy if the upload failed, so the next sign-in retries it
        if (upErr) return setError(`Progress from this device not saved: ${upErr.message}`)
      }
      localStorage.removeItem(LOCAL_KEY)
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
      const prev = statusesRef.current.get(itemId)
      const next = nextStatus(prev, status)
      if (next === prev) return
      const updated = new Map(statusesRef.current).set(itemId, next)
      statusesRef.current = updated
      setStatuses(updated)
      if (!client || !user) return writeLocal(updated)
      const { error } = await client.from('progress').upsert(
        { item_id: itemId, status: next, updated_at: new Date().toISOString() },
        // this tab may not know the item was solved on another device; a wrong attempt must not overwrite that
        { ignoreDuplicates: next === 'attempted' },
      )
      if (!error) return
      // kept in this browser; the next load merges it into the account
      writeLocal(readLocal().set(itemId, next))
      setError(`Progress not synced yet, kept on this device: ${error.message}`)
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
