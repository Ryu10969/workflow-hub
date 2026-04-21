import type {
  CompletionChecklist,
  EvidenceStatus,
  GanttDateCell,
  Priority,
  Task,
  TaskStatus,
} from './types'
import type { WbsState } from './reducer'
import { enumerateDates, isWeekend, parseDate } from './utils/dates'

export const selectSelectedTask = (state: WbsState): Task | null => {
  if (!state.selectedTaskId) return null
  return state.tasks.find((task) => task.id === state.selectedTaskId) ?? null
}

export const getDerivedTaskStatus = (task: Task, today: string): TaskStatus => {
  if (task.status === 'ON_HOLD') return 'ON_HOLD'
  if (task.progress >= 1) return 'DONE'
  if (task.progress === 0 && today <= task.deadline) return 'TODO'
  if (today > task.deadline && task.progress < 1) return 'DELAYED'
  return 'IN_PROGRESS'
}

export const getTaskStatusLabel = (status: TaskStatus): string => {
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

export const getEvidenceStatusLabel = (status: EvidenceStatus): string => {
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

export const getPriorityLabel = (priority: Priority): string => priority

export const getTaskStatusColor = (status: TaskStatus): string => {
  switch (status) {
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
      return 'border-amber-400/60 bg-amber-400/10 text-amber-200'
  }
}

export const getEvidenceStatusColor = (status: EvidenceStatus): string => {
  switch (status) {
    case 'APPROVED':
      return 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200'
    case 'SUBMITTED':
      return 'border-blue-400/50 bg-blue-400/10 text-blue-200'
    case 'NOT_SUBMITTED':
    default:
      return 'border-slate-400/50 bg-slate-400/10 text-slate-200'
  }
}

export const getProgressBarColor = (task: Task, today: string): string => {
  const status = getDerivedTaskStatus(task, today)
  switch (status) {
    case 'DONE':
      return '#27AE60'
    case 'DELAYED':
      return '#EB5757'
    case 'IN_PROGRESS':
      return '#2F80ED'
    case 'TODO':
    case 'ON_HOLD':
    default:
      return '#94A3B8'
  }
}

export const buildCompletionChecklist = (task: Task): CompletionChecklist => ({
  backlogDone: task.progress >= 0.5,
  evidenceReady: task.evidenceStatus === 'APPROVED',
  previousPhaseDone: task.progress >= 0.25,
  managerApproved: task.progress >= 1,
})

export const buildGanttDateCells = (
  startDate: string,
  endDate: string,
  today: string
): GanttDateCell[] => {
  return enumerateDates(startDate, endDate).map((date) => {
    const parsed = parseDate(date)
    const month = parsed.getUTCMonth() + 1
    const day = parsed.getUTCDate()
    const weekday = parsed.getUTCDay()
    return {
      date,
      day,
      weekdayLabel: ['日', '月', '火', '水', '木', '金', '土'][weekday],
      monthLabel: `${month}月`,
      isWeekend: isWeekend(parsed),
      isToday: date === today,
    }
  })
}

export interface MonthGroup {
  label: string
  span: number
}

export const buildMonthGroups = (cells: GanttDateCell[]): MonthGroup[] => {
  if (cells.length === 0) return []
  const groups: MonthGroup[] = []
  let current = cells[0].monthLabel
  let span = 0
  for (const cell of cells) {
    if (cell.monthLabel !== current) {
      groups.push({ label: current, span })
      current = cell.monthLabel
      span = 1
    } else {
      span += 1
    }
  }
  groups.push({ label: current, span })
  return groups
}

export const getTodayIndex = (cells: GanttDateCell[]): number => cells.findIndex((cell) => cell.isToday)

export const getTodayLineLeft = (cells: GanttDateCell[], cellWidth: number): number => {
  const idx = getTodayIndex(cells)
  if (idx < 0) return -1
  return idx * cellWidth + cellWidth / 2
}
