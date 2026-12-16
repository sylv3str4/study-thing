import { act, render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import ProgressProvider from './ProgressProvider'
import { useProgressContext } from '../lib/progress'

function fakeClient(rows: { item_id: string; status: string }[], upsertError: { message: string } | null = null) {
  const upsert = vi.fn(async () => ({ error: upsertError }))
  const client = {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'u1', email: 'me@x.com' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({ select: async () => ({ data: rows, error: null }), upsert }),
  }
  return { client: client as unknown as SupabaseClient, upsert }
}

let ctx: ReturnType<typeof useProgressContext>
function Probe() {
  ctx = useProgressContext()
  return <span>{ctx.user?.email ?? 'anon'}</span>
}

test('loads rows on sign-in and upserts without downgrading', async () => {
  const { client, upsert } = fakeClient([{ item_id: 'p1', status: 'correct' }])
  render(<ProgressProvider client={client}><Probe /></ProgressProvider>)
  await screen.findByText('me@x.com')
  expect(ctx.statuses.get('p1')).toBe('correct')
  await act(() => ctx.save('p1', 'attempted'))
  expect(ctx.statuses.get('p1')).toBe('correct')
  expect(upsert).not.toHaveBeenCalled()
  await act(() => ctx.save('p2', 'attempted'))
  expect(ctx.statuses.get('p2')).toBe('attempted')
  expect(upsert).toHaveBeenCalledWith(expect.objectContaining({ item_id: 'p2', status: 'attempted' }))
})

test('surfaces save errors', async () => {
  const { client } = fakeClient([], { message: 'boom' })
  render(<ProgressProvider client={client}><Probe /></ProgressProvider>)
  await screen.findByText('me@x.com')
  await act(() => ctx.save('p1', 'correct'))
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/boom/))
})

test('without a client, save is a no-op and nothing breaks', async () => {
  render(<ProgressProvider client={null}><Probe /></ProgressProvider>)
  await act(() => ctx.save('p1', 'correct'))
  expect(ctx.statuses.size).toBe(0)
  expect(screen.getByText('anon')).toBeInTheDocument()
})
