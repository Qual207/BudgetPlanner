import { useState } from 'react'
import { useCategoryMutations } from '../../hooks/useCategories'
import type { Category } from '../../lib/types'

const PRESET_COLORS = ['#e8a598', '#9cb5a8', '#e8c4c4', '#c4a77d', '#a598b5', '#98b5a8']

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
    <form onSubmit={handleSubmit} className="rounded-[var(--radius-soft)] bg-[var(--color-paper)] p-4 shadow-[var(--shadow-soft)] space-y-3">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Category name (e.g. Food, School)"
        required
        className="w-full px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
      />
      <input
        type="text"
        value={icon}
        onChange={(e) => setIcon(e.target.value)}
        placeholder="Emoji or icon (optional)"
        className="w-full px-3 py-2 rounded-[var(--radius-soft)] border border-[var(--color-blossom)]/60 bg-white text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--color-coral)]/50"
      />
      <div className="flex flex-wrap gap-2">
        {PRESET_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setColor(c)}
            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-[var(--color-ink)]' : 'border-transparent'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-[var(--radius-soft)] bg-[var(--color-sage)] hover:bg-[var(--color-sage)]/90 text-[var(--color-ink)] font-medium transition-colors"
        >
          {category ? 'Update' : 'Add'}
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
