/** Credit card-style cycle: period closes on the 20th (inclusive), next period starts the 21st. */

const pad = (n: number) => String(n).padStart(2, '0')

export function formatYMD(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Inclusive start/end as YYYY-MM-DD for the period that closes on `closingYear`-`closingMonth`-20 */
export function getStatementPeriodBounds(closingMonth: number, closingYear: number): { start: string; end: string } {
  const end = new Date(closingYear, closingMonth - 1, 20)
  const start = new Date(closingYear, closingMonth - 1, 20)
  start.setMonth(start.getMonth() - 1)
  start.setDate(21)
  return { start: formatYMD(start), end: formatYMD(end) }
}

/** Union of all periods that close in this calendar year (Jan 20 … Dec 20). */
export function getStatementYearBounds(year: number): { start: string; end: string } {
  const start = new Date(year - 1, 11, 21)
  const end = new Date(year, 11, 20)
  return { start: formatYMD(start), end: formatYMD(end) }
}

export function listDatesInclusive(start: string, end: string): string[] {
  const [ys, ms, ds] = start.split('-').map(Number)
  const [ye, me, de] = end.split('-').map(Number)
  const out: string[] = []
  const cur = new Date(ys, ms - 1, ds)
  const last = new Date(ye, me - 1, de).getTime()
  while (cur.getTime() <= last) {
    out.push(formatYMD(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return out
}

/** Which statement period (by closing month/year) contains this YYYY-MM-DD */
export function closingPeriodForDate(dateStr: string): { month: number; year: number } {
  const y = parseInt(dateStr.slice(0, 4), 10)
  const m = parseInt(dateStr.slice(5, 7), 10)
  const day = parseInt(dateStr.slice(8, 10), 10)
  if (day >= 21) {
    let cm = m + 1
    let cy = y
    if (cm > 12) {
      cm = 1
      cy += 1
    }
    return { month: cm, year: cy }
  }
  return { month: m, year: y }
}

export function getCurrentStatementClosing(): { month: number; year: number } {
  const now = new Date()
  return closingPeriodForDate(formatYMD(now))
}

export function statementPeriodShortLabel(closingMonth: number, closingYear: number): string {
  const { start, end } = getStatementPeriodBounds(closingMonth, closingYear)
  const sy = parseInt(start.slice(0, 4), 10)
  const sm = parseInt(start.slice(5, 7), 10)
  const sd = parseInt(start.slice(8, 10), 10)
  const ey = parseInt(end.slice(0, 4), 10)
  const em = parseInt(end.slice(5, 7), 10)
  const ed = parseInt(end.slice(8, 10), 10)
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${names[sm - 1]} ${sd}, ${sy} – ${names[em - 1]} ${ed}, ${ey}`
}
