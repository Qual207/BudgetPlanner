import { useMemo } from 'react'
import { useExpensesForYear } from '../../hooks/useExpenses'

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface YearOverviewProps {
  year: number
}

export default function YearOverview({ year }: YearOverviewProps) {
  const { data: expenses, isLoading } = useExpensesForYear(year)

  const byMonth = useMemo(() => {
    const map: Record<number, number> = {}
    for (let m = 1; m <= 12; m++) map[m] = 0
    ;(expenses ?? []).forEach((e) => {
      const m = parseInt(e.date.slice(5, 7), 10)
      map[m] = (map[m] ?? 0) + Number(e.amount)
    })
    return map
  }, [expenses])

  const maxAmount = Math.max(...Object.values(byMonth), 1)

  if (isLoading) {
    return (
      <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-soft)] animate-pulse backdrop-blur-sm">
        <div className="h-5 w-28 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)]/50 mb-4" />
        <div className="flex gap-1 items-end h-24">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-[var(--color-blue-soft)]/40"
              style={{ height: `${20 + (i % 5) * 12}%` }}
            />
          ))}
        </div>
      </div>
    )
  }

  const yearTotal = Object.values(byMonth).reduce((a, b) => a + b, 0)

  return (
    <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-soft)] backdrop-blur-sm smooth">
      <h2 className="text-sm font-medium text-[var(--color-ink-muted)] mb-1">Spending by month</h2>
      <p className="text-lg font-semibold text-[var(--color-ink)] mb-4">{year} · ${yearTotal.toFixed(2)} total</p>
      <div className="flex gap-1 items-end h-20">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
          <div
            key={m}
            className="flex-1 flex flex-col items-center gap-0.5 group h-full"
            title={`${MONTH_NAMES[m - 1]}: $${byMonth[m].toFixed(2)}`}
          >
            <span className="text-[10px] text-[var(--color-ink-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
              ${byMonth[m].toFixed(0)}
            </span>
            <div className="w-full flex-1 min-h-[4px] flex flex-col justify-end">
              <div
                className="w-full rounded-t bg-[var(--color-blue)]/70 hover:bg-[var(--color-blue)] smooth"
                style={{ height: `${Math.max(4, (byMonth[m] / maxAmount) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-[var(--color-ink-muted)]">{MONTH_NAMES[m - 1]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
