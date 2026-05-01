import { useState } from 'react'
import MonthYearPicker from '../components/dashboard/MonthYearPicker'
import AnalyticsDashboard from '../components/dashboard/AnalyticsDashboard'
import ExpenseList from '../components/dashboard/ExpenseList'
import { getCurrentStatementClosing } from '../lib/statementPeriod'

export default function Statement() {
  const initial = getCurrentStatementClosing()
  const [month, setMonth] = useState(initial.month)
  const [year, setYear] = useState(initial.year)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-semibold text-[var(--color-ink)] mb-1">Statement period</h1>
        <p className="text-sm text-[var(--color-ink-muted)] max-w-2xl">
          Each period runs from the 21st through the 20th of the following calendar month. The month and year you select are the statement closing date (the month that contains the 20th). The main dashboard still uses calendar months.
        </p>
      </div>
      <MonthYearPicker month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
      <AnalyticsDashboard month={month} year={year} billingCycle="statement" />

      <div className="pt-6 border-t border-[var(--color-border)] space-y-4">
        <p className="text-sm text-[var(--color-ink-muted)]">
          All transactions for the selected statement (same date range as the charts). You can add, edit, or delete items here; new expenses default to a date inside this period.
        </p>
        <ExpenseList month={month} year={year} billingCycle="statement" heading="Expenses in this statement" />
      </div>
    </div>
  )
}
