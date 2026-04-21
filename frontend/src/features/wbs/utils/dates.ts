const DAY_MS = 24 * 60 * 60 * 1000

export function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00Z`)
}

export function formatDate(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(value: string, days: number): string {
  const base = parseDate(value)
  return formatDate(new Date(base.getTime() + days * DAY_MS))
}

export function isWeekend(value: string | Date): boolean {
  const date = typeof value === 'string' ? parseDate(value) : value
  const day = date.getUTCDay()
  return day === 0 || day === 6
}

export function getBusinessDaysBetween(startDate: string, endDate: string): number {
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  if (end.getTime() < start.getTime()) return 0

  let count = 0
  for (let current = start.getTime(); current <= end.getTime(); current += DAY_MS) {
    if (!isWeekend(new Date(current))) count++
  }
  return count
}

export function enumerateDates(startDate: string, endDate: string): string[] {
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  if (end.getTime() < start.getTime()) return []

  const dates: string[] = []
  for (let current = start.getTime(); current <= end.getTime(); current += DAY_MS) {
    dates.push(formatDate(new Date(current)))
  }
  return dates
}
