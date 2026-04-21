export type TaskStatus = 'DONE' | 'IN_PROGRESS' | 'DELAYED' | 'TODO' | 'ON_HOLD'

export type EvidenceStatus = 'NOT_SUBMITTED' | 'SUBMITTED' | 'APPROVED'

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW'

export type Weight = 'CRITICAL' | 'HEAVY' | 'NORMAL' | 'LIGHT'

export type ProjectType = 'WEB_APP' | 'BATCH' | 'INFRA'

export type TeamRole = 'PM' | 'SE' | 'FE' | 'BE'

export interface Project {
  id: string
  name: string
  startDate: string
  endDate: string
  projectType: ProjectType
}

export interface Task {
  id: string
  taskName: string
  priority: Priority
  owner: string
  assignee: string
  startDate: string
  endDate: string
  deadline: string
  evidenceStatus: EvidenceStatus
  ticketNo: string
  progress: number
  notes: string
  status?: TaskStatus
  weight?: Weight
}

export interface TeamMember {
  id: string
  name: string
  role: TeamRole
}

export interface TaskTemplate {
  id: string
  name: string
  defaultDuration: number
  role: TeamRole
  dependsOn?: string[]
  requiresEvidence: boolean
}

export interface PhaseTemplate {
  id: string
  name: string
  tasks: TaskTemplate[]
}

export interface WbsTemplate {
  id: string
  projectType: ProjectType
  phases: PhaseTemplate[]
}

export interface AutoDraftForm {
  projectType: ProjectType
  startDate: string
  members: TeamMember[]
}

export interface CompletionChecklist {
  backlogDone: boolean
  evidenceReady: boolean
  previousPhaseDone: boolean
  managerApproved: boolean
}

export interface GanttDateCell {
  date: string
  day: number
  weekdayLabel: string
  monthLabel: string
  isWeekend: boolean
  isToday: boolean
}
