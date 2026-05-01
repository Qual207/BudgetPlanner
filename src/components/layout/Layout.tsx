import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Layout() {
  const { user, signOut } = useAuth()

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm px-3 py-1.5 rounded-[var(--radius-sm)] smooth ${
      isActive
        ? 'bg-[var(--color-pink-soft)] text-[var(--color-ink)] font-medium'
        : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-blue-soft)]/50 hover:text-[var(--color-ink)]'
    }`

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)] backdrop-blur-xl sticky top-0 z-10 smooth">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <NavLink to="/" end className="font-display font-semibold text-[var(--color-ink)] text-base tracking-tight hover:opacity-80 smooth">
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
              <NavLink to="/statement" className={navLinkClass}>
                Statement
              </NavLink>
              <NavLink to="/settings" className={navLinkClass}>
                Settings
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--color-ink-muted)] truncate max-w-[120px]" title={user?.email ?? ''}>
              {user?.email}
            </span>
            <button
              type="button"
              onClick={() => signOut()}
              className="px-3 py-1.5 rounded-[var(--radius-sm)] bg-[var(--color-pink-soft)] hover:bg-[var(--color-pink)]/40 text-[var(--color-ink)] smooth"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
