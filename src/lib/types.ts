export interface Category {
  id: string
  user_id: string
  name: string
  color: string | null
  icon: string | null
  created_at: string
}

export interface Expense {
  id: string
  user_id: string
  category_id: string
  description: string
  amount: number
  date: string
  created_at: string
}

export interface ExpenseWithCategory extends Expense {
  categories: Category | null
}

export type CategoryInsert = Omit<Category, 'id' | 'user_id' | 'created_at'>
export type CategoryUpdate = Partial<Omit<Category, 'id' | 'user_id' | 'created_at'>>
export type ExpenseInsert = Omit<Expense, 'id' | 'user_id' | 'created_at'>
export type ExpenseUpdate = Partial<Omit<Expense, 'id' | 'user_id' | 'created_at'>>
