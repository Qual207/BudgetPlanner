import { useState } from 'react'
import { useCategories } from '../../hooks/useCategories'
import CategoryForm from './CategoryForm'
import CategoryCard from './CategoryCard'

export default function CategoryList() {
  const { data: categories, isLoading } = useCategories()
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

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="px-4 py-2 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)] hover:bg-[var(--color-blue)]/60 text-[var(--color-ink)] font-medium smooth"
      >
        Add category
      </button>

      {adding && (
        <CategoryForm
          onClose={() => setAdding(false)}
          onSaved={() => setAdding(false)}
        />
      )}

      {!categories?.length && !adding ? (
        <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-8 text-center text-[var(--color-ink-muted)] shadow-[var(--shadow-soft)] backdrop-blur-sm">
          No categories yet. Add one to start tracking expenses.
        </div>
      ) : (
        <ul className="space-y-2">
          {categories?.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              onEdit={setEditingId}
              editingId={editingId}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
