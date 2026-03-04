import { useState } from 'react'
import { useExpensesForMonth } from '../../hooks/useExpenses'
import ExpenseForm from '../expenses/ExpenseForm'
import ExpenseItem from '../expenses/ExpenseItem'

interface ExpenseListProps {
  month: number
  year: number
}

export default function ExpenseList({ month, year }: ExpenseListProps) {
  const { data: expenses, isLoading } = useExpensesForMonth(month, year)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-[var(--radius-soft)] bg-[var(--color-paper)] animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-[var(--color-ink)]">Expenses</h2>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-[var(--radius-soft)] bg-[var(--color-sage)]/80 hover:bg-[var(--color-sage)] text-[var(--color-ink)] font-medium transition-colors"
        >
          Add expense
        </button>
      </div>

      {showAdd && (
        <ExpenseForm
          defaultDate={`${year}-${String(month).padStart(2, '0')}-01`}
          onClose={() => setShowAdd(false)}
          onSaved={() => setShowAdd(false)}
        />
      )}

      {!expenses?.length ? (
        <div className="rounded-[var(--radius-soft)] bg-[var(--color-paper)] p-8 text-center text-[var(--color-ink-muted)] shadow-[var(--shadow-soft)] animate-fade-in">
          No expenses this month. Add one above.
        </div>
      ) : (
        <ul className="space-y-2">
          {expenses.map((exp) => (
            <li key={exp.id}>
              {editingId === exp.id ? (
                <ExpenseForm
                  expense={exp}
                  onClose={() => setEditingId(null)}
                  onSaved={() => setEditingId(null)}
                />
              ) : (
                <ExpenseItem
                  expense={exp}
                  onEdit={() => setEditingId(exp.id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
