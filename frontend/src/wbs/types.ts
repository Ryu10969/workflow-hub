export type StatusCode = 'DONE' | 'IN_PROGRESS' | 'DELAYED' | 'TODO' | 'ON_HOLD'
export type EvidenceStatusCode = 'NOT_SUBMITTED' | 'SUBMITTED' | 'APPROVED'
export type PriorityCode = 'HIGH' | 'MEDIUM' | 'LOW'
export type WeightCode = 'CRITICAL' | 'HEAVY' | 'NORMAL' | 'LIGHT'

export type WbsTemplateRole = 'PM' | 'SE' | 'FE' | 'BE'
export type WbsProjectType = 'WEB_APP' | 'BATCH' | 'INFRA'

export type WbsRowTask = {
  /** 表示用ID（例: PRJ1-20SE-001） */
  id: string
  taskName: string
  priority: PriorityCode
  owner: string
  assignee: string

  /** YYYY-MM-DD */
  startDate: string
  endDate: string
  deadline: string

  /** 0〜1（1で100%） */
  progress: number
  notes?: string

  evidenceStatus: EvidenceStatusCode
  /** 詳細モーダル表示用（将来APIでattachmentsに差し替え） */
  evidenceUrls: string[]
  ticketNo: string

  /** Template生成時・依存関係のため */
  dependsOnIds: string[]
  requiresEvidence: boolean
  /** 例外完了（管理者承認） */
  adminApprovedCompletion: boolean
}

export type TeamConfig = Record<WbsTemplateRole, string>

export type WbsTemplateTask = {
  id: string
  name: string
  defaultDuration: number // 営業日（start/end計算用）
  role: WbsTemplateRole
  dependsOn: string[]
  requiresEvidence: boolean
}

export type WbsTemplatePhase = {
  name: string
  tasks: WbsTemplateTask[]
}

export type WbsTemplate = {
  projectType: WbsProjectType
  phases: WbsTemplatePhase[]
}

