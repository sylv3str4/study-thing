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
  // an attempt never overwrites a row another device may have marked solved
  expect(upsert).toHaveBeenLastCalledWith(expect.objectContaining({ item_id: 'p2', status: 'attempted' }), { ignoreDuplicates: true })
  await act(() => ctx.save('p2', 'correct'))
  expect(upsert).toHaveBeenLastCalledWith(expect.objectContaining({ item_id: 'p2', status: 'correct' }), { ignoreDuplicates: false })
})

test('surfaces save errors and keeps the progress on this device for the next load', async () => {
  localStorage.clear()
  const { client } = fakeClient([], { message: 'boom' })
  render(<ProgressProvider client={client}><Probe /></ProgressProvider>)
  await screen.findByText('me@x.com')
  await act(() => ctx.save('p1', 'correct'))
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/boom/))
  expect(JSON.parse(localStorage.getItem('study-progress')!)).toEqual({ p1: 'correct' })
  localStorage.clear()
})

test('without a client, nothing breaks', async () => {
  localStorage.clear()
  render(<ProgressProvider client={null}><Probe /></ProgressProvider>)
  await act(() => ctx.save('p1', 'correct'))
  expect(screen.getByText('anon')).toBeInTheDocument()
})

describe('logged out: progress kept on this device', () => {
  beforeEach(() => localStorage.clear())

  test('saves to localStorage and survives a remount', async () => {
    const { unmount } = render(<ProgressProvider client={null}><Probe /></ProgressProvider>)
    await act(() => ctx.save('p1', 'correct'))
    expect(ctx.statuses.get('p1')).toBe('correct')
    unmount()
    render(<ProgressProvider client={null}><Probe /></ProgressProvider>)
    expect(ctx.statuses.get('p1')).toBe('correct')
  })

  test('ignores corrupt or unknown stored values', () => {
    localStorage.setItem('study-progress', JSON.stringify({ p1: 'correct', p2: 'hacked', p3: 7 }))
    render(<ProgressProvider client={null}><Probe /></ProgressProvider>)
    expect([...ctx.statuses]).toEqual([['p1', 'correct']])
    localStorage.setItem('study-progress', '{not json')
    render(<ProgressProvider client={null}><Probe /></ProgressProvider>)
    expect(ctx.statuses.size).toBe(0)
  })

  test('on sign-in, local progress is merged up without downgrading, then cleared', async () => {
    localStorage.setItem('study-progress', JSON.stringify({ p1: 'attempted', p2: 'correct' }))
    const { client, upsert } = fakeClient([{ item_id: 'p1', status: 'correct' }])
    render(<ProgressProvider client={client}><Probe /></ProgressProvider>)
    await screen.findByText('me@x.com')
    await waitFor(() => expect(ctx.statuses.get('p2')).toBe('correct'))
    expect(ctx.statuses.get('p1')).toBe('correct')
    expect(upsert).toHaveBeenCalledWith([expect.objectContaining({ item_id: 'p2', status: 'correct' })])
    expect(localStorage.getItem('study-progress')).toBeNull()
  })
})
