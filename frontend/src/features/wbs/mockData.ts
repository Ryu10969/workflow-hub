import { WBS_TEMPLATES as LEGACY_TEMPLATES, getMockWbsRows } from '../../wbs/mockWbs'
import type { AutoDraftForm, Project, Task, TeamMember, WbsTemplate } from './types'

export const project: Project = {
  id: 'PRJ1',
  name: '販売入力開発機能開発',
  startDate: '2026-04-01',
  endDate: '2026-05-31',
  projectType: 'WEB_APP',
}

export const teamMembers: TeamMember[] = [
  { id: 'U-PM-01', name: '佐藤雅之', role: 'PM' },
  { id: 'U-SE-01', name: '鈴木淳也', role: 'SE' },
  { id: 'U-FE-01', name: '飯島富美子', role: 'FE' },
  { id: 'U-BE-01', name: '後藤紀子', role: 'BE' },
]

export const autoDraftForm: AutoDraftForm = {
  projectType: 'WEB_APP',
  startDate: '2026-04-01',
  members: teamMembers,
}

export const initialTasks: Task[] = getMockWbsRows().map((task) => ({
  id: task.id,
  taskName: task.taskName,
  priority: task.priority,
  owner: task.owner,
  assignee: task.assignee,
  startDate: task.startDate,
  endDate: task.endDate,
  deadline: task.deadline,
  evidenceStatus: task.evidenceStatus,
  ticketNo: task.ticketNo,
  progress: task.progress,
  notes: task.notes ?? '',
}))

export const templates: WbsTemplate[] = LEGACY_TEMPLATES.map((template, tIdx) => ({
  id: `TPL-${tIdx + 1}`,
  projectType: template.projectType,
  phases: template.phases.map((phase, pIdx) => ({
    id: `PH-${pIdx + 1}`,
    name: phase.name,
    tasks: phase.tasks.map((task) => ({
      id: task.id,
      name: task.name,
      defaultDuration: task.defaultDuration,
      role: task.role,
      dependsOn: task.dependsOn,
      requiresEvidence: task.requiresEvidence,
    })),
  })),
}))
