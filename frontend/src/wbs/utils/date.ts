import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)

export const DAY_MS = 24 * 60 * 60 * 1000

export function parseISODateToUtc(dateStr: string): Date {
  // dayjs(utc)でTZ依存を排除
  return dayjs.utc(dateStr, 'YYYY-MM-DD').toDate()
}

export function toISODate(date: Date): string {
  return dayjs.utc(date).format('YYYY-MM-DD')
}

export function isWeekend(date: Date): boolean {
  const day = date.getUTCDay()
  return day === 0 || day === 6 // Sun/Sat
}

export function weekdayJP(date: Date): string {
  const day = date.getUTCDay()
  return ['日', '月', '火', '水', '木', '金', '土'][day]
}

export function getDateRangeInclusive(startISO: string, endISO: string): string[] {
  const start = parseISODateToUtc(startISO)
  const end = parseISODateToUtc(endISO)
  const days = Math.floor((end.getTime() - start.getTime()) / DAY_MS)
  const result: string[] = []
  for (let i = 0; i <= days; i++) {
    result.push(toISODate(new Date(start.getTime() + i * DAY_MS)))
  }
  return result
}

export function addBusinessDaysInclusive(startISO: string, businessDays: number): string {
  // businessDays=1 => startISO を返す（営業日として start を含める）
  let count = 0
  let cursor = parseISODateToUtc(startISO)
  while (true) {
    if (!isWeekend(cursor)) count++
    if (count >= businessDays) return toISODate(cursor)
    cursor = new Date(cursor.getTime() + DAY_MS)
  }
}

export function businessDaysBetweenInclusive(startISO: string, endISO: string): number {
  const range = getDateRangeInclusive(startISO, endISO)
  let count = 0
  for (const iso of range) {
    const d = parseISODateToUtc(iso)
    if (!isWeekend(d)) count++
  }
  return count
}

export function diffDays(startISO: string, endISO: string): number {
  const start = parseISODateToUtc(startISO)
  const end = parseISODateToUtc(endISO)
  return Math.floor((end.getTime() - start.getTime()) / DAY_MS)
}

