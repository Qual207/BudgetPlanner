import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function SignUpForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error: err } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (err) {
      setError(err.message)
      return
    }
    setSuccess(true)
    setTimeout(() => navigate('/'), 1500)
  }

  if (success) {
    return (
      <div className="rounded-[var(--radius-soft)] bg-[var(--color-sage)]/20 text-[var(--color-ink)] px-3 py-2 text-sm text-center">
        Account created. Redirecting...
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-[var(--radius-soft)] bg-[var(--color-coral)]/20 text-[var(--color-ink)] px-3 py-2 text-sm">
          {error}
        </div>
      )}
      <div>
        <label htmlFor="signup-email" className="block text-sm font-medium text-[var(--color-ink-muted)] mb-1">
          Email
        </label>
        <input
          id="signup-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="signup-password" className="block text-sm font-medium text-[var(--color-ink-muted)] mb-1">
          Password
        </label>
        <input
          id="signup-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
          placeholder="At least 6 characters"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-[var(--radius-soft)] bg-[var(--color-coral)] hover:bg-[var(--color-coral)]/90 text-[var(--color-ink)] font-medium transition-colors disabled:opacity-60"
      >
        {loading ? 'Creating account...' : 'Sign up'}
      </button>
    </form>
  )
}
