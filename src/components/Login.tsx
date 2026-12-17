import { useState } from 'react'
import { loadSupabase, supabaseConfigured } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)

  if (!supabaseConfigured) return <main><h1>Log in</h1><p>Saving progress is off: Supabase isn't configured (see README).</p></main>

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')
    setError(null)
    const client = (await loadSupabase())!
    const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
    if (error) {
      setError(error.message)
      setState('idle')
    } else setState('sent')
  }

  return (
    <main>
      <h1>Log in</h1>
      {state === 'sent' ? (
        <p role="status">Check your email for a login link.</p>
      ) : (
        <form onSubmit={submit} className="answer">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" disabled={state === 'sending'}>Send link</button>
        </form>
      )}
      {error && <p role="alert" className="err">{error}</p>}
    </main>
  )
}
