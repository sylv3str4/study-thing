import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function makeClient(url?: string, key?: string): SupabaseClient | null {
  return url && key ? createClient(url, key) : null
}

export const supabase = makeClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
