import { useState } from 'react'
import { useExpensesByCategory } from '../../hooks/useExpenses'
import { useCategoryMutations } from '../../hooks/useCategories'
import type { Category } from '../../lib/types'
import CategoryForm from './CategoryForm'
import ExpenseItem from '../expenses/ExpenseItem'

interface CategoryCardProps {
  category: Category
  onEdit: (id: string) => void
  editingId: string | null
}

export default function CategoryCard({ category, onEdit, editingId }: CategoryCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { data: expenses, isLoading } = useExpensesByCategory(expanded ? category.id : null)
  const { deleteCategory } = useCategoryMutations()
  const isEditing = editingId === category.id

  const total = (expenses ?? []).reduce((sum, e) => sum + Number(e.amount), 0)
  const count = expenses?.length ?? 0

  if (isEditing) {
    return (
      <li className="rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/50 bg-[var(--color-paper)] shadow-[var(--shadow-card)] overflow-hidden">
        <CategoryForm
          category={category}
          onClose={() => onEdit('')}
          onSaved={() => onEdit('')}
        />
      </li>
    )
  }

  return (
    <li className="rounded-[var(--radius-soft)] border border-[var(--color-wood)]/20 bg-[var(--color-paper)] shadow-[var(--shadow-soft)] overflow-hidden transition-shadow hover:shadow-[var(--shadow-card)]">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: category.color ?? 'var(--color-wood)' }}
          />
          <span className="font-medium text-[var(--color-ink)] truncate">
            {category.icon ? `${category.icon} ` : ''}{category.name}
          </span>
          {count > 0 && (
            <span className="text-sm text-[var(--color-ink-muted)]">
              {count} expense{count !== 1 ? 's' : ''} · ${total.toFixed(2)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="flex items-center gap-1 px-2 py-1 rounded text-sm text-[var(--color-ink-muted)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onEdit(category.id) }}
              className="hover:text-[var(--color-ink)] hover:bg-[var(--color-blossom)]/20 rounded px-1"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); deleteCategory.mutate(category.id) }}
              className="hover:text-[var(--color-coral)] hover:underline rounded px-1"
            >
              Delete
            </button>
          </span>
          <span
            className={`inline-block transition-transform text-[var(--color-ink-muted)] ${expanded ? 'rotate-180' : ''}`}
            aria-hidden
          >
            ▼
          </span>
        </div>
      </button>
      {expanded && (
        <div className="border-t border-[var(--color-blossom)]/30 bg-[var(--color-cream)]/50 px-4 py-3 animate-fade-in">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-12 rounded bg-[var(--color-paper)] animate-pulse" />
              ))}
            </div>
          ) : !expenses?.length ? (
            <p className="text-sm text-[var(--color-ink-muted)] py-2">No expenses in this category yet.</p>
          ) : (
            <ul className="space-y-2">
              {expenses.map((exp) => (
                <li key={exp.id}>
                  <ExpenseItem expense={exp} onEdit={() => {}} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  )
}
