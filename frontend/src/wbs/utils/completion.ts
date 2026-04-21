import type { EvidenceStatusCode, StatusCode, WbsRowTask } from '../types'
import { computeWbsStatus } from './status'

export type CompletionReasonKind = 'BACKLOG_NOT_DONE' | 'EVIDENCE_MISSING' | 'PRE_TASK_NOT_DONE' | 'ADMIN_APPROVAL_PENDING'

export type CompletionReason = {
  kind: CompletionReasonKind
  message: string
}

export function isEvidenceSufficient(evidenceStatus: EvidenceStatusCode): boolean {
  return evidenceStatus !== 'NOT_SUBMITTED'
}

function isTaskDoneStrict(task: WbsRowTask, todayISO: string): boolean {
  // DONE 可否判定の“核”を UI 側で使う
  // - progress >= 1 は DONE とみなす（= Backlog DONE）
  // - evidenceStatus が NOT_SUBMITTED の場合は DONE 不可（= Evidence不足）
  const status = computeWbsStatus({ progress: task.progress, deadline: task.deadline, todayISO })
  return status === 'DONE'
}

export function computeCompletionCheck(args: {
  task: WbsRowTask
  tasks: WbsRowTask[]
  todayISO: string
}): {
  canComplete: boolean
  statusCode: StatusCode
  reasons: CompletionReason[]
  backlogDone: boolean
  evidenceOk: boolean
  preOk: boolean
  adminApprovedCompletion: boolean
} {
  const { task, tasks, todayISO } = args

  const statusCode = computeWbsStatus({ progress: task.progress, deadline: task.deadline, todayISO })
  const backlogDone = statusCode === 'DONE'
  const evidenceOk = isEvidenceSufficient(task.evidenceStatus)
  const preTasks = task.dependsOnIds
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is WbsRowTask => Boolean(t))

  const preOk = preTasks.every((dep) => {
    const depBacklogDone = isTaskDoneStrict(dep, todayISO)
    const depEvidenceOk = isEvidenceSufficient(dep.evidenceStatus)
    return depBacklogDone && depEvidenceOk
  })

  const hardOk = backlogDone && evidenceOk && preOk
  const canComplete = hardOk || task.adminApprovedCompletion

  const reasons: CompletionReason[] = []
  if (!backlogDone) {
    const msg = statusCode === 'DELAYED' ? 'Backlog 未完了（期限超過）' : 'Backlog 未完了'
    reasons.push({ kind: 'BACKLOG_NOT_DONE', message: msg })
  }
  if (!evidenceOk) {
    reasons.push({ kind: 'EVIDENCE_MISSING', message: 'Evidence 不足（証跡URLが未登録）' })
  }
  if (!preOk && preTasks.length > 0) {
    reasons.push({ kind: 'PRE_TASK_NOT_DONE', message: '前工程が未完了' })
  }
  if (!canComplete) {
    reasons.push({ kind: 'ADMIN_APPROVAL_PENDING', message: '管理者承認待ち（例外完了）' })
  }

  return { canComplete, statusCode, reasons, backlogDone, evidenceOk, preOk, adminApprovedCompletion: task.adminApprovedCompletion }
}

