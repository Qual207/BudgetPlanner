import { useState } from 'react'
import MonthYearPicker from '../components/dashboard/MonthYearPicker'
import ExpenseList from '../components/dashboard/ExpenseList'

export default function Expenses() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-semibold text-[var(--color-ink)]">Expenses</h1>
      <MonthYearPicker month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
      <ExpenseList month={month} year={year} />
    </div>
  )
}
