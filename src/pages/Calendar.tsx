import { useState, useMemo } from 'react'
import MonthYearPicker from '../components/dashboard/MonthYearPicker'
import CalendarGrid from '../components/calendar/CalendarGrid'
import { useExpensesForMonth } from '../hooks/useExpenses'
import ExpenseItem from '../components/expenses/ExpenseItem'

export default function Calendar() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const { data: expenses } = useExpensesForMonth(month, year)
  const selectedDayExpenses = useMemo(
    () => (selectedDate ? (expenses ?? []).filter((e) => e.date === selectedDate) : []),
    [expenses, selectedDate],
  )
  const selectedTotal = selectedDayExpenses.reduce((s, e) => s + Number(e.amount), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="font-display text-xl font-semibold text-[var(--color-ink)]">
        Calendar
      </h1>
      <MonthYearPicker month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
      <CalendarGrid
        month={month}
        year={year}
        selectedDate={selectedDate}
        onSelectDate={(date) => setSelectedDate((prev) => (prev === date ? null : date))}
      />
      {selectedDate && (
        <div className="rounded-[var(--radius-soft)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm animate-slide-up">
          <h2 className="text-sm font-medium text-[var(--color-ink-muted)] mb-2">
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
            {selectedDayExpenses.length > 0 && (
              <span className="ml-2 font-semibold text-[var(--color-ink)]">
                ${selectedTotal.toFixed(2)} total
              </span>
            )}
          </h2>
          {selectedDayExpenses.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)]">No expenses on this day.</p>
          ) : (
            <ul className="space-y-2">
              {selectedDayExpenses.map((exp) => (
                <li key={exp.id}>
                  <ExpenseItem expense={exp} onEdit={() => {}} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
