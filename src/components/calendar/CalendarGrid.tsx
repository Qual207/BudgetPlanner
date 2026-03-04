import { useMemo } from 'react'
import { useExpensesForMonth } from '../../hooks/useExpenses'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface CalendarGridProps {
  month: number
  year: number
  selectedDate: string | null
  onSelectDate: (date: string) => void
}

export default function CalendarGrid({ month, year, selectedDate, onSelectDate }: CalendarGridProps) {
  const { data: expenses, isLoading } = useExpensesForMonth(month, year)

  const { days, byDate } = useMemo(() => {
    const start = new Date(year, month - 1, 1)
    const end = new Date(year, month, 0)
    const startDay = start.getDay()
    const numDays = end.getDate()
    const byDate: Record<string, { total: number; count: number }> = {}
    ;(expenses ?? []).forEach((e) => {
      const d = e.date
      if (!byDate[d]) byDate[d] = { total: 0, count: 0 }
      byDate[d].total += Number(e.amount)
      byDate[d].count += 1
    })
    const pad = startDay
    const totalCells = pad + numDays
    const rows = Math.ceil(totalCells / 7)
    const days: { date: string; day: number; isCurrentMonth: boolean }[] = []
    for (let i = 0; i < pad; i++) {
      const d = new Date(year, month - 1, -pad + i + 1)
      days.push({
        date: d.toISOString().slice(0, 10),
        day: d.getDate(),
        isCurrentMonth: false,
      })
    }
    for (let i = 1; i <= numDays; i++) {
      const date = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`
      days.push({ date, day: i, isCurrentMonth: true })
    }
    const remaining = rows * 7 - days.length
    const lastDate = new Date(year, month - 1, numDays)
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(lastDate)
      d.setDate(d.getDate() + i)
      days.push({
        date: d.toISOString().slice(0, 10),
        day: d.getDate(),
        isCurrentMonth: false,
      })
    }
    return { days, byDate }
  }, [month, year, expenses])

  if (isLoading) {
    return (
      <div className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-soft)] animate-pulse backdrop-blur-sm">
        <div className="h-6 w-32 mb-4 rounded-[var(--radius-sm)] bg-[var(--color-pink-soft)]/40" />
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)]/30" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-[var(--radius-soft)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)] overflow-hidden backdrop-blur-sm">
      <div className="grid grid-cols-7 border-b border-[var(--color-border)] bg-[var(--color-bg-start)]/50">
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="py-2 text-center text-xs font-medium text-[var(--color-ink-muted)]"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px bg-[var(--color-border)]/30 p-1">
        {days.map(({ date, day, isCurrentMonth }) => {
          const info = byDate[date]
          const isSelected = selectedDate === date
          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelectDate(date)}
              className={`
                aspect-square min-h-[3rem] flex flex-col items-center justify-center rounded-[var(--radius-sm)] text-sm smooth
                ${!isCurrentMonth ? 'text-[var(--color-ink-muted)]/50 bg-[var(--color-bg-end)]/30' : 'bg-[var(--color-surface-solid)]/80 text-[var(--color-ink)] hover:bg-[var(--color-pink-soft)]/40'}
                ${isSelected ? 'ring-2 ring-[var(--color-pink)] ring-inset' : ''}
              `}
            >
              <span className="font-medium">{day}</span>
              {info && info.count > 0 && (
                <span className="text-xs text-[var(--color-blue)] font-medium">
                  ${info.total.toFixed(0)}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
