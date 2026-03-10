import { useState, useCallback, useRef } from 'react'
import MonthYearPicker from '../components/dashboard/MonthYearPicker'
import SummaryCard from '../components/dashboard/SummaryCard'
import CategoryBreakdown from '../components/dashboard/CategoryBreakdown'
import YearOverview from '../components/dashboard/YearOverview'
import AnalyticsDashboard from '../components/dashboard/AnalyticsDashboard'

const STORAGE_KEY = 'budget-planner-dashboard-order'
const DEFAULT_ORDER = ['summary', 'breakdown', 'year'] as const
type SectionId = (typeof DEFAULT_ORDER)[number]

function loadOrder(): SectionId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [...DEFAULT_ORDER]
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed) || parsed.length !== 3) return [...DEFAULT_ORDER]
    const valid: SectionId[] = []
    for (const id of parsed) {
      if (DEFAULT_ORDER.includes(id as SectionId) && !valid.includes(id as SectionId)) valid.push(id as SectionId)
    }
    const missing = DEFAULT_ORDER.filter((id) => !valid.includes(id))
    return [...valid, ...missing]
  } catch {
    return [...DEFAULT_ORDER]
  }
}

function saveOrder(order: SectionId[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order))
  } catch {
    // ignore
  }
}

export default function Dashboard() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [sectionOrder, setSectionOrder] = useState<SectionId[]>(loadOrder)
  const analyticsRef = useRef<HTMLElement | null>(null)

  const [draggedId, setDraggedId] = useState<SectionId | null>(null)

  const scrollToAnalytics = useCallback(() => {
    const el = analyticsRef.current
    if (!el) return
    const headerOffset = 72
    const targetTop = el.getBoundingClientRect().top + window.scrollY - headerOffset
    const startTop = window.scrollY
    const distance = targetTop - startTop
    const duration = 700
    const startTime = performance.now()
    const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

    function step(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = easeOutCubic(progress)
      window.scrollTo(0, startTop + distance * eased)
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [])

  const handleDragStart = useCallback((e: React.DragEvent, id: SectionId) => {
    setDraggedId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
    e.dataTransfer.setData('application/json', JSON.stringify({ id }))
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggedId(null)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent, targetId: SectionId) => {
      e.preventDefault()
      const id = e.dataTransfer.getData('text/plain') as SectionId
      if (!id || id === targetId || !DEFAULT_ORDER.includes(id)) return
      const current = [...sectionOrder]
      const fromIdx = current.indexOf(id)
      const toIdx = current.indexOf(targetId)
      if (fromIdx === -1 || toIdx === -1) return
      current.splice(fromIdx, 1)
      current.splice(toIdx, 0, id)
      setSectionOrder(current)
      saveOrder(current)
      setDraggedId(null)
    },
    [sectionOrder],
  )

  const renderSection = (id: SectionId) => {
    const isDragging = draggedId === id
    return (
      <div
        key={id}
        className={`group relative rounded-[var(--radius-soft)] transition-opacity ${isDragging ? 'opacity-60' : ''}`}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, id)}
      >
        <div
          className="absolute right-3 top-3 z-10 cursor-grab active:cursor-grabbing text-[var(--color-ink-muted)]/50 hover:text-[var(--color-ink-muted)] touch-none"
          aria-label="Drag to reorder"
          title="Drag to reorder"
          draggable
          onDragStart={(e) => handleDragStart(e, id)}
          onDragEnd={handleDragEnd}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="opacity-70">
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </div>
        <div className="pr-8">
          {id === 'summary' && <SummaryCard month={month} year={year} />}
          {id === 'breakdown' && <CategoryBreakdown month={month} year={year} />}
          {id === 'year' && <YearOverview year={year} />}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <MonthYearPicker month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
      {sectionOrder.map(renderSection)}

      <div className="pt-2 flex justify-center">
        <button
          type="button"
          onClick={scrollToAnalytics}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-soft)] bg-[var(--color-blue-soft)] hover:bg-[var(--color-blue)]/60 text-[var(--color-ink)] font-medium smooth shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)]"
          aria-label="Scroll to analytics dashboard"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-3 3" />
          </svg>
          View analytics
        </button>
      </div>

      <section ref={analyticsRef} id="analytics-scroll-target">
        <AnalyticsDashboard month={month} year={year} />
      </section>
    </div>
  )
}
