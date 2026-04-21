import type { EvidenceStatusCode, PriorityCode, StatusCode } from '../types'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)

export const TODAY_FIXED_ISO = '2026-04-06'
export const GANTT_START_ISO = '2026-04-01'
export const GANTT_END_ISO = '2026-05-14'

export function computeWbsStatus(args: {
  progress: number
  deadline: string
  todayISO?: string
}): StatusCode {
  const today = args.todayISO ?? TODAY_FIXED_ISO
  const deadline = args.deadline

  // progress >= 1 -> DONE
  if (args.progress >= 1) return 'DONE'

  // progress === 0 and today <= deadline -> TODO
  if (args.progress === 0) {
    return compareISODate(today, deadline) <= 0 ? 'TODO' : 'DELAYED'
  }

  // today > deadline and progress < 1 -> DELAYED
  if (compareISODate(today, deadline) > 0) return 'DELAYED'

  return 'IN_PROGRESS'
}

export function compareISODate(a: string, b: string): number {
  const da = dayjs.utc(a, 'YYYY-MM-DD').valueOf()
  const db = dayjs.utc(b, 'YYYY-MM-DD').valueOf()
  if (da === db) return 0
  return da < db ? -1 : 1
}

export function evidenceStatusLabel(code: EvidenceStatusCode): string {
  switch (code) {
    case 'APPROVED':
      return '承認済'
    case 'SUBMITTED':
      return '提出済'
    case 'NOT_SUBMITTED':
    default:
      return '未提出'
  }
}

export function evidenceStatusChipClass(code: EvidenceStatusCode): string {
  switch (code) {
    case 'APPROVED':
      return 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200'
    case 'SUBMITTED':
      return 'border-blue-400/50 bg-blue-400/10 text-blue-200'
    case 'NOT_SUBMITTED':
    default:
      return 'border-slate-400/50 bg-slate-400/10 text-slate-200'
  }
}

export function priorityLabel(code: PriorityCode): string {
  switch (code) {
    case 'HIGH':
      return 'HIGH'
    case 'MEDIUM':
      return 'MEDIUM'
    case 'LOW':
    default:
      return 'LOW'
  }
}

export function priorityChipClass(code: PriorityCode): string {
  switch (code) {
    case 'HIGH':
      return 'border-red-400/50 bg-red-400/10 text-red-200'
    case 'MEDIUM':
      return 'border-blue-400/50 bg-blue-400/10 text-blue-200'
    case 'LOW':
    default:
      return 'border-slate-500/60 bg-slate-500/10 text-slate-200'
  }
}

export function statusBadgeClass(code: StatusCode): string {
  switch (code) {
    case 'DONE':
      return 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
    case 'IN_PROGRESS':
      return 'border-blue-400/60 bg-blue-400/10 text-blue-200'
    case 'DELAYED':
      return 'border-red-400/60 bg-red-400/10 text-red-200'
    case 'TODO':
      return 'border-slate-400/60 bg-slate-400/10 text-slate-200'
    case 'ON_HOLD':
    default:
      return 'border-slate-500/60 bg-slate-500/10 text-slate-200'
  }
}

export function statusBadgeLabel(code: StatusCode): string {
  switch (code) {
    case 'DONE':
      return 'DONE'
    case 'IN_PROGRESS':
      return '進行中'
    case 'DELAYED':
      return '遅延'
    case 'TODO':
      return '未着手'
    case 'ON_HOLD':
    default:
      return 'ON_HOLD'
  }
}

