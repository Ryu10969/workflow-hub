import type { EvidenceStatus, Priority, TaskStatus } from '../types'

export function taskStatusLabel(status: TaskStatus): string {
  switch (status) {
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
      return '保留'
  }
}

export function evidenceStatusLabel(status: EvidenceStatus): string {
  switch (status) {
    case 'APPROVED':
      return '承認済'
    case 'SUBMITTED':
      return '提出済'
    case 'NOT_SUBMITTED':
    default:
      return '未提出'
  }
}

export function priorityLabel(priority: Priority): string {
  return priority
}
