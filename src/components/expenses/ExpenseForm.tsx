import { useState, useEffect } from 'react'
import { useCategories } from '../../hooks/useCategories'
import { useExpenseMutations } from '../../hooks/useExpenses'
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
  const [date, setDate] = useState(expense?.date ?? defaultDate ?? new Date().toISOString().slice(0, 10))
  const [categoryId, setCategoryId] = useState(expense?.category_id ?? '')
  const { data: categories } = useCategories()
  const { addExpense, updateExpense } = useExpenseMutations()

  useEffect(() => {
    if (!categoryId && categories?.length) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const num = parseFloat(amount)
    if (Number.isNaN(num) || num <= 0 || !categoryId) return
    if (expense) {
      await updateExpense.mutateAsync({ id: expense.id, description, amount: num, date, category_id: categoryId })
    } else {
      await addExpense.mutateAsync({ description, amount: num, date, category_id: categoryId })
    }
    onSaved()
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[var(--radius-soft)] bg-[var(--color-paper)] p-4 shadow-[var(--shadow-soft)] space-y-3">
      <input
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What was the purchase?"
        required
        className="w-full px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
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
          className="flex-1 min-w-[80px] px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          required
          disabled={!categories?.length}
          className="px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50 disabled:opacity-60"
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
          className="px-4 py-2 rounded-[var(--radius-soft)] bg-[var(--color-sage)] hover:bg-[var(--color-sage)]/90 text-[var(--color-ink)] font-medium transition-colors"
        >
          {expense ? 'Update' : 'Add'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-[var(--radius-soft)] bg-[var(--color-paper)] border border-[var(--color-blossom)]/60 text-[var(--color-ink-muted)] hover:bg-[var(--color-blossom)]/20 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
