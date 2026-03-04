import { Link } from 'react-router-dom'
import SignUpForm from '../components/auth/SignUpForm'

export default function SignUp() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-card)] backdrop-blur-sm animate-slide-up">
        <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)] mb-6 text-center">Budget Planner</h1>
        <SignUpForm />
        <p className="mt-4 text-center text-sm text-[var(--color-ink-muted)]">
          Already have an account? <Link to="/login" className="text-[var(--color-pink)] hover:underline smooth">Log in</Link>
        </p>
      </div>
    </div>
  )
}
