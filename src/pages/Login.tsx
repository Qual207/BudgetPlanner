import { Link } from 'react-router-dom'
import LoginForm from '../components/auth/LoginForm'

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-card)] backdrop-blur-sm animate-slide-up">
        <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)] mb-6 text-center">Budget Planner</h1>
        <LoginForm />
        <p className="mt-4 text-center text-sm text-[var(--color-ink-muted)]">
          No account? <Link to="/signup" className="text-[var(--color-pink)] hover:underline smooth">Sign up</Link>
        </p>
      </div>
    </div>
  )
}
