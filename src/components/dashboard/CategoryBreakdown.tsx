import { useExpensesForMonth } from '../../hooks/useExpenses'

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

interface CategoryBreakdownProps {
  month: number
  year: number
}

export default function CategoryBreakdown({ month, year }: CategoryBreakdownProps) {
  const { data: expenses, isLoading } = useExpensesForMonth(month, year)

  const total = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) ?? 0
  const byCategory = (expenses ?? []).reduce<Record<string, { name: string; sum: number; color: string | null }>>((acc, e) => {
    const cat = e.categories
    const id = e.category_id
    if (!acc[id]) {
      acc[id] = { name: cat?.name ?? 'Uncategorized', sum: 0, color: cat?.color ?? null }
    }
    acc[id].sum += Number(e.amount)
    return acc
  }, {})
  const entries = Object.entries(byCategory).sort((a, b) => b[1].sum - a[1].sum)
  const maxSum = Math.max(...entries.map(([, v]) => v.sum), 1)

  if (isLoading) {
    return (
      <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-soft)] animate-pulse backdrop-blur-sm">
        <div className="h-5 w-40 rounded-[var(--radius-sm)] bg-[var(--color-pink-soft)]/50 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-10 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)]/30" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-soft)] backdrop-blur-sm smooth">
      <h2 className="text-sm font-medium text-[var(--color-ink-muted)] mb-3">
        {MONTH_NAMES[month - 1]} {year} · By category
      </h2>
      {entries.length === 0 ? (
        <p className="text-sm text-[var(--color-ink-muted)] py-4">No spending this month yet.</p>
      ) : (
        <div className="space-y-4">
          {entries.map(([id, { name, sum, color }]) => (
            <div key={id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 mr-2"
                  style={{ backgroundColor: color ?? 'var(--color-lavender)' }}
                />
                <span className="font-medium text-[var(--color-ink)]">{name}</span>
                <span className="text-[var(--color-ink-muted)]">
                  ${sum.toFixed(2)}
                  {total > 0 && (
                    <span className="ml-1 opacity-80">({((sum / total) * 100).toFixed(0)}%)</span>
                  )}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--color-border)]/50 overflow-hidden">
                <div
                  className="h-full rounded-full smooth"
                  style={{
                    width: `${(sum / maxSum) * 100}%`,
                    backgroundColor: color ?? 'var(--color-lavender)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
