import type { Expense, Period } from './types'

function todayStr() {
  const d = new Date()
  return toYMD(d)
}

function toYMD(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function addDays(ymd: string, days: number) {
  const [y, m, d] = ymd.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + days)
  return toYMD(dt)
}

function startOfMonth(ymd: string) {
  return `${ymd.slice(0, 7)}-01`
}

export function filterByPeriod(
  list: Expense[],
  period: Period,
  anchorYmd: string
): Expense[] {
  if (period === 'all') return list

  if (period === 'today') {
    return list.filter((e) => e.date === anchorYmd)
  }

  if (period === 'week') {
    const end = anchorYmd
    const start = addDays(anchorYmd, -6)
    return list.filter((e) => e.date >= start && e.date <= end)
  }

  if (period === 'month') {
    const prefix = anchorYmd.slice(0, 7)
    return list.filter((e) => e.date.startsWith(prefix))
  }

  return list
}

export { todayStr, toYMD, startOfMonth }
