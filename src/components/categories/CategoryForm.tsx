import { useState } from 'react'
import { useCategoryMutations } from '../../hooks/useCategories'
import type { Category } from '../../lib/types'

const PRESET_COLORS = [
  '#e8b4bc', '#a8c5e0', '#c4b8dc', '#d4a5b0', '#b5c9e0', '#d4c4e0',
  '#9dd4c4', '#f0c9a8', '#b8a8d4', '#e8a8c0', '#7eb8d4', '#d4b8a8',
  '#a8d4bc', '#e0b8d4', '#b4c8e8', '#f5d4a8', '#c8a8e0', '#a8e0d4',
]

interface CategoryFormProps {
  category?: Category
  onClose: () => void
  onSaved: () => void
}

export default function CategoryForm({ category, onClose, onSaved }: CategoryFormProps) {
  const [name, setName] = useState(category?.name ?? '')
  const [color, setColor] = useState(category?.color ?? PRESET_COLORS[0])
  const [icon, setIcon] = useState(category?.icon ?? '')
  const { addCategory, updateCategory } = useCategoryMutations()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    if (category) {
      await updateCategory.mutateAsync({ id: category.id, name: name.trim(), color, icon: icon || null })
    } else {
      await addCategory.mutateAsync({ name: name.trim(), color, icon: icon || null })
    }
    onSaved()
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-4 shadow-[var(--shadow-soft)] space-y-3 backdrop-blur-sm">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Category name (e.g. Food, School)"
        required
        className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-pink)]/40 smooth"
      />
      <input
        type="text"
        value={icon}
        onChange={(e) => setIcon(e.target.value)}
        placeholder="Emoji or icon (optional)"
        className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-white/90 text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-pink)]/40 smooth"
      />
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            className={`w-8 h-8 rounded-full border-2 smooth ${color === c ? 'border-[var(--color-ink)] scale-110' : 'border-transparent hover:scale-105'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)] hover:bg-[var(--color-blue)]/60 text-[var(--color-ink)] font-medium smooth"
        >
          {category ? 'Update' : 'Add'}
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
