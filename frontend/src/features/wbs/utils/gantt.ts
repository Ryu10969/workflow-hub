import type { GanttDateCell, Task } from '../types'

export function isDateInTaskRange(task: Task, date: string): boolean {
  return date >= task.startDate && date <= task.endDate
}

export function getTaskBarStartIndex(task: Task, cells: GanttDateCell[]): number {
  return cells.findIndex((cell) => cell.date === task.startDate)
}

export function getTaskBarEndIndex(task: Task, cells: GanttDateCell[]): number {
  return cells.findIndex((cell) => cell.date === task.endDate)
}

export function getTaskBarSpan(task: Task, cells: GanttDateCell[]): number {
  const start = getTaskBarStartIndex(task, cells)
  const end = getTaskBarEndIndex(task, cells)
  if (start < 0 || end < 0 || end < start) return 1
  return end - start + 1
}
