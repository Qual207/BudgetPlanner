import { Link } from 'react-router-dom'
import LoginForm from '../components/auth/LoginForm'

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-cream)] px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)] mb-6 text-center">Budget Planner</h1>
        <LoginForm />
        <p className="mt-4 text-center text-sm text-[var(--color-ink-muted)]">
          No account? <Link to="/signup" className="text-[var(--color-coral)] hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  )
}
