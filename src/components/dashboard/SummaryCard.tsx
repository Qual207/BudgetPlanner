import { useExpensesForMonth } from '../../hooks/useExpenses'

interface SummaryCardProps {
  month: number
  year: number
}

export default function SummaryCard({ month, year }: SummaryCardProps) {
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

  if (isLoading) {
    return (
      <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-soft)] animate-pulse backdrop-blur-sm">
        <div className="h-6 w-24 bg-[var(--color-pink-soft)]/50 rounded-[var(--radius-sm)] mb-4" />
        <div className="h-8 w-32 bg-[var(--color-pink-soft)]/50 rounded-[var(--radius-sm)]" />
      </div>
    )
  }

  return (
    <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-soft)] backdrop-blur-sm smooth">
      <h2 className="text-sm font-medium text-[var(--color-ink-muted)] mb-1">Total spent</h2>
      <p className="text-2xl font-semibold text-[var(--color-ink)]">${total.toFixed(2)}</p>
      {Object.keys(byCategory).length > 0 && (
        <ul className="mt-4 space-y-2.5">
          {Object.entries(byCategory).map(([id, { name, sum, color }]) => (
            <li key={id} className="flex items-center justify-between text-sm smooth">
              <span
                className="w-2 h-2 rounded-full shrink-0 mr-2.5"
                style={{ backgroundColor: color ?? 'var(--color-lavender)' }}
              />
              <span className="text-[var(--color-ink-muted)]">{name}</span>
              <span className="font-medium text-[var(--color-ink)]">${sum.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
