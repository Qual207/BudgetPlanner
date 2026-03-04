import CategoryList from '../components/categories/CategoryList'

export default function Categories() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-semibold text-[var(--color-ink)]">Categories</h1>
      <CategoryList />
    </div>
  )
}
