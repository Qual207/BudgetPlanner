import { useState } from 'react'
import MonthYearPicker from '../components/dashboard/MonthYearPicker'
import SummaryCard from '../components/dashboard/SummaryCard'
import ExpenseList from '../components/dashboard/ExpenseList'

export default function Dashboard() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  return (
    <div className="space-y-6 animate-fade-in">
      <MonthYearPicker month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
      <SummaryCard month={month} year={year} />
      <ExpenseList month={month} year={year} />
    </div>
  )
}
