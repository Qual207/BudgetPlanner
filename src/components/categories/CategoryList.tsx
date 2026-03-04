import { useState } from 'react'
import { useCategories, useCategoryMutations } from '../../hooks/useCategories'
import CategoryForm from './CategoryForm'

export default function CategoryList() {
  const { data: categories, isLoading } = useCategories()
  const { deleteCategory } = useCategoryMutations()
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-[var(--radius-soft)] bg-[var(--color-paper)] animate-pulse" />
        ))}
      </div>
    )
  }

  const editing = categories?.find((c) => c.id === editingId)

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="px-4 py-2 rounded-[var(--radius-soft)] bg-[var(--color-sage)]/80 hover:bg-[var(--color-sage)] text-[var(--color-ink)] font-medium transition-colors"
      >
        Add category
      </button>

      {adding && (
        <CategoryForm
          onClose={() => setAdding(false)}
          onSaved={() => setAdding(false)}
        />
      )}

      {editing && (
        <CategoryForm
          category={editing}
          onClose={() => setEditingId(null)}
          onSaved={() => setEditingId(null)}
        />
      )}

      {!categories?.length && !adding ? (
        <div className="rounded-[var(--radius-soft)] bg-[var(--color-paper)] p-8 text-center text-[var(--color-ink-muted)] shadow-[var(--shadow-soft)]">
          No categories yet. Add one to start tracking expenses.
        </div>
      ) : (
        <ul className="space-y-2">
          {categories?.filter((c) => c.id !== editingId).map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between rounded-[var(--radius-soft)] bg-[var(--color-paper)] px-4 py-3 shadow-[var(--shadow-soft)] group"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color ?? 'var(--color-wood)' }}
                />
                <span className="font-medium text-[var(--color-ink)]">
                  {cat.icon ? `${cat.icon} ` : ''}{cat.name}
                </span>
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => setEditingId(cat.id)}
                  className="px-2 py-1 text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory.mutate(cat.id)}
                  className="px-2 py-1 text-sm text-[var(--color-coral)] hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
