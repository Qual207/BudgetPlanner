import { useState, useEffect } from 'react'
import { useCategories } from '../../hooks/useCategories'
import { useExpenseMutations } from '../../hooks/useExpenses'
import { formatYMD } from '../../lib/statementPeriod'
import type { ExpenseWithCategory } from '../../lib/types'

interface ExpenseFormProps {
  expense?: ExpenseWithCategory
  defaultDate?: string
  onClose: () => void
  onSaved: () => void
}

export default function ExpenseForm({ expense, defaultDate, onClose, onSaved }: ExpenseFormProps) {
  const [description, setDescription] = useState(expense?.description ?? '')
  const [amount, setAmount] = useState(expense?.amount?.toString() ?? '')
  const [date, setDate] = useState(expense?.date ?? defaultDate ?? formatYMD(new Date()))
  const [categoryId, setCategoryId] = useState(expense?.category_id ?? '')
  const [error, setError] = useState<string | null>(null)
  const { data: categories } = useCategories()
  const { addExpense, updateExpense } = useExpenseMutations()

  useEffect(() => {
    if (!categoryId && categories?.length) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const num = parseFloat(amount)
    if (Number.isNaN(num) || num <= 0 || !categoryId) return
    try {
      if (expense?.id) {
        await updateExpense.mutateAsync({
          id: expense.id,
          description: description.trim(),
          amount: num,
          date,
          category_id: categoryId,
        })
      } else {
        await addExpense.mutateAsync({ description: description.trim(), amount: num, date, category_id: categoryId })
      }
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-4 shadow-[var(--shadow-soft)] space-y-3 backdrop-blur-sm animate-slide-up">
      {error && (
        <div className="rounded-[var(--radius-sm)] bg-[var(--color-pink-soft)]/60 text-[var(--color-ink)] px-3 py-2 text-sm">
          {error}
        </div>
      )}
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What was the purchase?"
        required
        className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-pink)]/40 smooth"
      />
      <div className="flex flex-wrap gap-3">
        <input
          type="number"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          required
          className="flex-1 min-w-[80px] px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-pink)]/40 smooth"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-pink)]/40 smooth"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          disabled={!categories?.length}
          className="px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-pink)]/40 disabled:opacity-60 smooth"
        >
          <option value="">
            {categories?.length ? 'Category' : 'Add a category first'}
          </option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)] hover:bg-[var(--color-blue)]/60 text-[var(--color-ink)] font-medium smooth"
        >
          {expense ? 'Update' : 'Add'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-[var(--radius-sm)] bg-transparent border border-[var(--color-border)] text-[var(--color-ink-muted)] hover:bg-[var(--color-pink-soft)]/30 smooth"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
