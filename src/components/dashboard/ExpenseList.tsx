import { useMemo, useState } from 'react'
import { useExpensesForMonth, useExpensesForStatementPeriod } from '../../hooks/useExpenses'
import { getStatementPeriodBounds } from '../../lib/statementPeriod'
import ExpenseForm from '../expenses/ExpenseForm'
import ExpenseItem from '../expenses/ExpenseItem'

interface ExpenseListProps {
  month: number
  year: number
  /** `statement` uses closing month/year (21st → next month 20th). */
  billingCycle?: 'calendar' | 'statement'
  /** List title; defaults to "Expenses". */
  heading?: string
}

function defaultDateInStatement(closingMonth: number, closingYear: number): string {
  const { start, end } = getStatementPeriodBounds(closingMonth, closingYear)
  const today = new Date().toISOString().slice(0, 10)
  if (today >= start && today <= end) return today
  return end
}

export default function ExpenseList({ month, year, billingCycle = 'calendar', heading = 'Expenses' }: ExpenseListProps) {
  const { data: calendarExpenses, isLoading: calendarLoading } = useExpensesForMonth(month, year, {
    enabled: billingCycle === 'calendar',
  })
  const { data: statementExpenses, isLoading: statementLoading } = useExpensesForStatementPeriod(month, year, {
    enabled: billingCycle === 'statement',
  })
  const expenses = billingCycle === 'statement' ? statementExpenses : calendarExpenses
  const isLoading = billingCycle === 'statement' ? statementLoading : calendarLoading

  const defaultDateForNew = useMemo(
    () => (billingCycle === 'statement' ? defaultDateInStatement(month, year) : new Date().toISOString().slice(0, 10)),
    [billingCycle, month, year],
  )

  const [editingId, setEditingId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-[var(--color-ink)]">{heading}</h2>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)] hover:bg-[var(--color-blue)]/60 text-[var(--color-ink)] font-medium smooth"
        >
          Add expense
        </button>
      </div>

      {showAdd && (
        <div className="animate-slide-up">
          <ExpenseForm
            defaultDate={defaultDateForNew}
            onClose={() => setShowAdd(false)}
            onSaved={() => setShowAdd(false)}
          />
        </div>
      )}

      {!expenses?.length ? (
        <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-8 text-center text-[var(--color-ink-muted)] shadow-[var(--shadow-soft)] animate-fade-in backdrop-blur-sm">
          {billingCycle === 'statement'
            ? 'No expenses in this statement period. Add one above.'
            : 'No expenses this month. Add one above.'}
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
