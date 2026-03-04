import { useExpenseMutations } from '../../hooks/useExpenses'
import type { ExpenseWithCategory } from '../../lib/types'

interface ExpenseItemProps {
  expense: ExpenseWithCategory
  onEdit: () => void
}

export default function ExpenseItem({ expense, onEdit }: ExpenseItemProps) {
  const { deleteExpense } = useExpenseMutations()
  const category = expense.categories

  return (
    <div className="flex items-center justify-between rounded-[var(--radius-soft)] bg-[var(--color-paper)] px-4 py-3 shadow-[var(--shadow-soft)] group">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: category?.color ?? 'var(--color-wood)' }}
        />
        <div className="min-w-0">
          <p className="font-medium text-[var(--color-ink)] truncate">{expense.description}</p>
          <p className="text-sm text-[var(--color-ink-muted)]">
            {category?.icon ? `${category.icon} ` : ''}{category?.name ?? 'Uncategorized'} · {expense.date}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="font-medium text-[var(--color-ink)]">${Number(expense.amount).toFixed(2)}</span>
        <button
          type="button"
          onClick={onEdit}
          className="opacity-0 group-hover:opacity-100 px-2 py-1 text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-opacity"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => deleteExpense.mutate(expense.id)}
          className="opacity-0 group-hover:opacity-100 px-2 py-1 text-sm text-[var(--color-coral)] hover:underline transition-opacity"
        >
          Delete
        </button>
      </div>
    </div>
  )
}
