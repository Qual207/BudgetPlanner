import { Link } from 'react-router-dom'
import SignUpForm from '../components/auth/SignUpForm'

export default function SignUp() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-cream)] px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)] mb-6 text-center">Budget Planner</h1>
        <SignUpForm />
        <p className="mt-4 text-center text-sm text-[var(--color-ink-muted)]">
          Already have an account? <Link to="/login" className="text-[var(--color-coral)] hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  )
}
