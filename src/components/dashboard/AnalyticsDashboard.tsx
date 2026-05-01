import { useMemo, useState } from 'react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useExpensesForMonth, useExpensesForYear, useExpensesForStatementPeriod, useExpensesForStatementYear } from '../../hooks/useExpenses'
import { listDatesInclusive, closingPeriodForDate, statementPeriodShortLabel, getStatementPeriodBounds } from '../../lib/statementPeriod'

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const CHART_COLORS = [
  '#e8b4bc', // --color-pink
  '#a8c5e0', // --color-blue
  '#c4b8dc', // --color-lavender
  '#c9a8b8', // --color-accent
  '#f5dde1', // --color-pink-soft
  '#dde8f2', // --color-blue-soft
]

interface AnalyticsDashboardProps {
  month: number
  year: number
  /** Calendar month (1–31) vs statement closing month (period ends on the 20th). */
  billingCycle?: 'calendar' | 'statement'
}

type ViewMode = 'month' | 'year'

/** Shared shape for area/bar charts so Recharts gets a consistent type */
interface TrajectoryChartDatum {
  label: string
  amount: number
}

export default function AnalyticsDashboard({ month, year, billingCycle = 'calendar' }: AnalyticsDashboardProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('month')

  const { data: calendarMonthExpenses, isLoading: calendarMonthLoading } = useExpensesForMonth(month, year, {
    enabled: billingCycle === 'calendar',
  })
  const { data: calendarYearExpenses, isLoading: calendarYearLoading } = useExpensesForYear(year, {
    enabled: billingCycle === 'calendar',
  })
  const { data: statementMonthExpenses, isLoading: statementMonthLoading } = useExpensesForStatementPeriod(month, year, {
    enabled: billingCycle === 'statement',
  })
  const { data: statementYearExpenses, isLoading: statementYearLoading } = useExpensesForStatementYear(year, {
    enabled: billingCycle === 'statement',
  })

  const monthExpenses = billingCycle === 'statement' ? statementMonthExpenses : calendarMonthExpenses
  const yearExpenses = billingCycle === 'statement' ? statementYearExpenses : calendarYearExpenses
  const monthLoading = billingCycle === 'statement' ? statementMonthLoading : calendarMonthLoading
  const yearLoading = billingCycle === 'statement' ? statementYearLoading : calendarYearLoading

  const isLoading = viewMode === 'month' ? monthLoading : yearLoading
  const expenses = viewMode === 'month' ? monthExpenses : yearExpenses

  // Daily trajectory for selected calendar month or statement period
  const dailyData = useMemo(() => {
    if (billingCycle === 'calendar') {
      if (!monthExpenses?.length) return []
      const daysInMonth = new Date(year, month, 0).getDate()
      const byDay: Record<number, number> = {}
      for (let d = 1; d <= daysInMonth; d++) byDay[d] = 0
      monthExpenses.forEach((e) => {
        const day = parseInt(e.date.slice(8, 10), 10)
        byDay[day] = (byDay[day] ?? 0) + Number(e.amount)
      })
      return Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => ({
        day,
        label: `${day}`,
        amount: byDay[day] ?? 0,
        cumulative: 0,
      })).map((row, i, arr) => {
        const cumulative = arr.slice(0, i + 1).reduce((s, r) => s + r.amount, 0)
        return { ...row, cumulative }
      })
    }

    const { start: periodStart, end: periodEnd } = getStatementPeriodBounds(month, year)
    const dates = listDatesInclusive(periodStart, periodEnd)

    const byDate: Record<string, number> = {}
    dates.forEach((d) => {
      byDate[d] = 0
    })
    ;(monthExpenses ?? []).forEach((e) => {
      if (byDate[e.date] !== undefined) byDate[e.date] += Number(e.amount)
    })

    return dates.map((dateStr, i) => {
      const dm = parseInt(dateStr.slice(5, 7), 10)
      const dd = parseInt(dateStr.slice(8, 10), 10)
      const label = `${MONTH_NAMES[dm - 1]} ${dd}`
      return { day: i + 1, label, amount: byDate[dateStr] ?? 0, cumulative: 0 }
    }).map((row, i, arr) => {
      const cumulative = arr.slice(0, i + 1).reduce((s, r) => s + r.amount, 0)
      return { ...row, cumulative }
    })
  }, [monthExpenses, month, year, billingCycle])

  // Monthly trajectory for calendar year, or totals by statement close month
  const monthlyData = useMemo(() => {
    if (!yearExpenses?.length) return []
    const byMonth: Record<number, number> = {}
    for (let m = 1; m <= 12; m++) byMonth[m] = 0
    if (billingCycle === 'calendar') {
      yearExpenses.forEach((e) => {
        const m = parseInt(e.date.slice(5, 7), 10)
        byMonth[m] = (byMonth[m] ?? 0) + Number(e.amount)
      })
    } else {
      yearExpenses.forEach((e) => {
        const c = closingPeriodForDate(e.date)
        if (c.year !== year) return
        byMonth[c.month] = (byMonth[c.month] ?? 0) + Number(e.amount)
      })
    }
    return Array.from({ length: 12 }, (_, i) => i + 1).map((m) => ({
      month: m,
      label: MONTH_NAMES[m - 1],
      amount: byMonth[m] ?? 0,
      cumulative: 0,
    })).map((row, i, arr) => {
      const cumulative = arr.slice(0, i + 1).reduce((s, r) => s + r.amount, 0)
      return { ...row, cumulative }
    })
  }, [yearExpenses, year, billingCycle])

  // Category breakdown for current view
  const categoryData = useMemo(() => {
    const list = expenses ?? []
    const byCategory = list.reduce<Record<string, { name: string; sum: number; color: string | null }>>((acc, e) => {
      const cat = e.categories
      const id = e.category_id
      if (!acc[id]) {
        acc[id] = { name: cat?.name ?? 'Uncategorized', sum: 0, color: cat?.color ?? null }
      }
      acc[id].sum += Number(e.amount)
      return acc
    }, {})
    return Object.entries(byCategory)
      .map(([id, { name, sum, color }]) => ({ id, name, value: sum, color }))
      .sort((a, b) => b.value - a.value)
  }, [expenses])

  const trajectoryData: TrajectoryChartDatum[] = useMemo(
    () =>
      viewMode === 'month'
        ? dailyData.map(({ label, amount }) => ({ label, amount }))
        : monthlyData.map(({ label, amount }) => ({ label, amount })),
    [viewMode, dailyData, monthlyData],
  )
  const total = (expenses ?? []).reduce((s, e) => s + Number(e.amount), 0)

  const tooltipValueFormatter = (value: unknown) =>
    [`$${Number(typeof value === 'number' ? value : 0).toFixed(2)}`, 'Spent'] as [string, string]
  const tooltipDollarFormatter = (value: unknown) =>
    [`$${Number(typeof value === 'number' ? value : 0).toFixed(2)}`, ''] as [string, string]

  if (isLoading) {
    return (
      <section className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-soft)] backdrop-blur-sm animate-pulse">
        <div className="h-8 w-48 rounded-[var(--radius-sm)] bg-[var(--color-pink-soft)]/50 mb-6" />
        <div className="h-64 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)]/40 mb-6" />
        <div className="h-48 rounded-[var(--radius-sm)] bg-[var(--color-blue-soft)]/30" />
      </section>
    )
  }

  return (
    <section
      id="analytics-dashboard"
      className="rounded-[var(--radius-soft)] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-soft)] backdrop-blur-sm animate-analytics-in"
      aria-labelledby="analytics-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 id="analytics-heading" className="text-lg font-semibold text-[var(--color-ink)]">
          Analytics
        </h2>
        <div
          className="inline-flex rounded-[var(--radius-pill)] p-1 bg-[var(--color-border)]/50"
          role="tablist"
          aria-label="View period"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'month'}
            onClick={() => setViewMode('month')}
            className={`px-4 py-2 rounded-[var(--radius-pill)] text-sm font-medium smooth ${
              viewMode === 'month'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {billingCycle === 'statement' ? 'This statement' : 'This month'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'year'}
            onClick={() => setViewMode('year')}
            className={`px-4 py-2 rounded-[var(--radius-pill)] text-sm font-medium smooth ${
              viewMode === 'year'
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-soft)]'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            Full year
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--color-ink-muted)] mb-6">
        {viewMode === 'month'
          ? billingCycle === 'statement'
            ? `${statementPeriodShortLabel(month, year)} · $${total.toFixed(2)} total`
            : `${MONTH_NAMES[month - 1]} ${year} · $${total.toFixed(2)} total`
          : billingCycle === 'statement'
            ? `${year} · by statement close month · $${total.toFixed(2)} total`
            : `${year} · $${total.toFixed(2)} total`}
      </p>

      <div className="space-y-8">
        {/* Spending trajectory */}
        <div className="animate-chart-present" style={{ opacity: 0 }}>
          <h3 className="text-sm font-medium text-[var(--color-ink-muted)] mb-3">Spending over time</h3>
          {trajectoryData.length === 0 ? (
            <div className="h-56 rounded-[var(--radius-sm)] bg-[var(--color-border)]/20 flex items-center justify-center text-[var(--color-ink-muted)] text-sm">
              No spending in this period
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trajectoryData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trajectoryFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a8c5e0" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#a8c5e0" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.8} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--color-border)' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-solid)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      boxShadow: 'var(--shadow-soft)',
                    }}
                    labelStyle={{ color: 'var(--color-ink-muted)' }}
                    formatter={tooltipValueFormatter}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.label
                        ? viewMode === 'month' && billingCycle === 'calendar'
                          ? `Day ${payload[0].payload.label}`
                          : String(payload[0].payload.label)
                        : ''
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#a8c5e0"
                    strokeWidth={2}
                    fill="url(#trajectoryFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="animate-chart-present animate-chart-present-delay-1" style={{ opacity: 0 }}>
          <h3 className="text-sm font-medium text-[var(--color-ink-muted)] mb-3">By category</h3>
          {categoryData.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-muted)] py-4">No categories in this period</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={2}
                      label={({ percent }) => `${((percent ?? 0) * 100).toFixed(0)}%`}
                      labelLine={{ stroke: 'var(--color-ink-muted)' }}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={entry.id} fill={entry.color ?? CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-surface-solid)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        boxShadow: 'var(--shadow-soft)',
                      }}
                      formatter={tooltipDollarFormatter}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col justify-center space-y-2">
                {categoryData.map(({ id, name, value, color }, i) => (
                  <div key={id} className="flex items-center justify-between text-sm">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 mr-2"
                      style={{ backgroundColor: color ?? CHART_COLORS[i % CHART_COLORS.length] }}
                    />
                    <span className="text-[var(--color-ink)] truncate flex-1">{name}</span>
                    <span className="text-[var(--color-ink-muted)] font-medium ml-2">
                      ${value.toFixed(2)}
                      {total > 0 && (
                        <span className="opacity-80"> ({((value / total) * 100).toFixed(0)}%)</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Daily/monthly bars for extra clarity in dense view */}
        {trajectoryData.length > 0 && (
          <div className="animate-chart-present animate-chart-present-delay-2" style={{ opacity: 0 }}>
            <h3 className="text-sm font-medium text-[var(--color-ink-muted)] mb-3">
              {viewMode === 'month'
                ? 'Daily spending'
                : billingCycle === 'statement'
                  ? 'Totals by closing month'
                  : 'Monthly totals'}
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trajectoryData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.8} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: 'var(--color-ink-muted)' }}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--color-border)' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'var(--color-ink-muted)' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-solid)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      boxShadow: 'var(--shadow-soft)',
                    }}
                    formatter={tooltipValueFormatter}
                  />
                  <Bar dataKey="amount" fill="#a8c5e0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
