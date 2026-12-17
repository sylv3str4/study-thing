import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Known at load, so the UI can show "Log in" without waiting for the client library. */
export const supabaseConfigured = Boolean(url && key)

/** The client library (~190 kB) is fetched on demand, after first paint, instead of riding in the main bundle. */
export async function makeClient(url?: string, key?: string): Promise<SupabaseClient | null> {
  if (!url || !key) return null
  const { createClient } = await import('@supabase/supabase-js')
  return createClient(url, key)
}

let client: Promise<SupabaseClient | null> | undefined
export function loadSupabase() {
  return (client ??= makeClient(url, key))
}
