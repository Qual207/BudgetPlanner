import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Layout() {
  const { user, signOut } = useAuth()

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-[var(--radius-soft)] transition-colors ${
      isActive ? 'bg-[var(--color-coral)]/20 text-[var(--color-ink)]' : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-paper)]'
    }`

  return (
    <div className="min-h-screen bg-[var(--color-cream)] flex flex-col">
      <header className="border-b border-[var(--color-wood)]/20 bg-[var(--color-paper)]/95 backdrop-blur-sm sticky top-0 z-10 shadow-[var(--shadow-soft)]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <NavLink to="/" end className="font-display font-semibold text-[var(--color-ink)] text-lg tracking-tight hover:opacity-80 transition-opacity">
              Budget
            </NavLink>
            <nav className="flex flex-wrap items-center gap-0.5">
            <NavLink to="/" end className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/expenses" className={navLinkClass}>
              Expenses
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/calendar" className={navLinkClass}>
              Calendar
            </NavLink>
            <NavLink to="/settings" className={navLinkClass}>
              Settings
            </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--color-ink-muted)] truncate max-w-[140px]" title={user?.email ?? ''}>
              {user?.email}
            </span>
            <button
              type="button"
              onClick={() => signOut()}
              className="px-3 py-1.5 text-sm rounded-[var(--radius-soft)] bg-[var(--color-coral)]/30 hover:bg-[var(--color-coral)]/50 text-[var(--color-ink)] transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
