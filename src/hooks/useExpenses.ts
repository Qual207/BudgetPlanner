import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { ExpenseInsert, ExpenseUpdate, ExpenseWithCategory } from '../lib/types'
import { getStatementPeriodBounds, getStatementYearBounds } from '../lib/statementPeriod'

function getMonthBounds(month: number, year: number) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0)
  const end = `${year}-${String(month).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`
  return { start, end }
}

export function useExpensesForMonth(month: number, year: number, options?: { enabled?: boolean }) {
  const { start, end } = getMonthBounds(month, year)
  const enabled = options?.enabled !== false
  return useQuery({
    queryKey: ['expenses', month, year],
    enabled,
    queryFn: async (): Promise<ExpenseWithCategory[]> => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          categories (*)
        `)
        .eq('user_id', user.id)
        .gte('date', start)
        .lte('date', end)
        .order('date', { ascending: false })
      if (error) throw error
      return (data ?? []) as ExpenseWithCategory[]
    },
  })
}

export function useExpensesByCategory(categoryId: string | null) {
  return useQuery({
    queryKey: ['expenses', 'category', categoryId],
    queryFn: async (): Promise<ExpenseWithCategory[]> => {
      if (!categoryId) return []
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          categories (*)
        `)
        .eq('user_id', user.id)
        .eq('category_id', categoryId)
        .order('date', { ascending: false })
      if (error) throw error
      return (data ?? []) as ExpenseWithCategory[]
    },
    enabled: !!categoryId,
  })
}

function getYearBounds(year: number) {
  return {
    start: `${year}-01-01`,
    end: `${year}-12-31`,
  }
}

export function useExpensesForYear(year: number, options?: { enabled?: boolean }) {
  const { start, end } = getYearBounds(year)
  const enabled = options?.enabled !== false
  return useQuery({
    queryKey: ['expenses', 'year', year],
    enabled,
    queryFn: async (): Promise<ExpenseWithCategory[]> => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          categories (*)
        `)
        .eq('user_id', user.id)
        .gte('date', start)
        .lte('date', end)
        .order('date', { ascending: false })
      if (error) throw error
      return (data ?? []) as ExpenseWithCategory[]
    },
  })
}

/** Month/year = closing month/year (period ends on the 20th). */
export function useExpensesForStatementPeriod(closingMonth: number, closingYear: number, options?: { enabled?: boolean }) {
  const { start, end } = getStatementPeriodBounds(closingMonth, closingYear)
  const enabled = options?.enabled !== false
  return useQuery({
    queryKey: ['expenses', 'statement', closingMonth, closingYear],
    enabled,
    queryFn: async (): Promise<ExpenseWithCategory[]> => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          categories (*)
        `)
        .eq('user_id', user.id)
        .gte('date', start)
        .lte('date', end)
        .order('date', { ascending: false })
      if (error) throw error
      return (data ?? []) as ExpenseWithCategory[]
    },
  })
}

/** All expenses for statement periods that close in this calendar year. */
export function useExpensesForStatementYear(year: number, options?: { enabled?: boolean }) {
  const { start, end } = getStatementYearBounds(year)
  const enabled = options?.enabled !== false
  return useQuery({
    queryKey: ['expenses', 'statement-year', year],
    enabled,
    queryFn: async (): Promise<ExpenseWithCategory[]> => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          categories (*)
        `)
        .eq('user_id', user.id)
        .gte('date', start)
        .lte('date', end)
        .order('date', { ascending: false })
      if (error) throw error
      return (data ?? []) as ExpenseWithCategory[]
    },
  })
}

export function useExpenseMutations() {
  const qc = useQueryClient()

  const addExpense = useMutation({
    mutationFn: async (input: ExpenseInsert) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { data, error } = await supabase
        .from('expenses')
        .insert({ ...input, user_id: user.id })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_data) => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const updateExpense = useMutation({
    mutationFn: async ({ id, ...updates }: ExpenseUpdate & { id: string }) => {
      const payload: Record<string, unknown> = {}
      if (updates.description !== undefined) payload.description = updates.description
      if (updates.amount !== undefined) payload.amount = updates.amount
      if (updates.date !== undefined) payload.date = updates.date
      if (updates.category_id !== undefined) payload.category_id = updates.category_id
      if (Object.keys(payload).length === 0) return
      const { error } = await supabase.from('expenses').update(payload).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  const deleteExpense = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('expenses').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
    },
  })

  return { addExpense, updateExpense, deleteExpense }
}
