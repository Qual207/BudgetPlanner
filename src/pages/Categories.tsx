import CategoryList from '../components/categories/CategoryList'

export default function Categories() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-medium text-[var(--color-ink)]">Categories</h1>
      <CategoryList />
    </div>
  )
}
