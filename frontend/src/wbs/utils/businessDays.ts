import { businessDaysBetweenInclusive } from './date'

export function getBusinessDaysCount(startISO: string, endISO: string): number {
  return businessDaysBetweenInclusive(startISO, endISO)
}

