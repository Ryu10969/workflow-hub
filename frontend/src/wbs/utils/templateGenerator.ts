import type {
  EvidenceStatusCode,
  PriorityCode,
  TeamConfig,
  WbsProjectType,
  WbsRowTask,
  WbsTemplate,
  WbsTemplateRole,
} from '../types'
import { isWeekend, parseISODateToUtc, toISODate, addBusinessDaysInclusive } from './date'

export function normalizeStartToBusinessDay(startISO: string): string {
  let cursor = parseISODateToUtc(startISO)
  while (isWeekend(cursor)) cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000)
  return toISODate(cursor)
}

function addNextBusinessDayAfter(endISO: string): string {
  // endISO が営業日である前提だと、businessDays=2 で「終了日翌の次営業日」を得られる
  const normalized = normalizeStartToBusinessDay(endISO)
  return addBusinessDaysInclusive(normalized, 2)
}

function roleToPriority(args: { role: WbsTemplateRole; requiresEvidence: boolean }): PriorityCode {
  if (args.requiresEvidence) return 'HIGH'
  if (args.role === 'SE') return 'HIGH'
  if (args.role === 'PM') return 'MEDIUM'
  if (args.role === 'FE' || args.role === 'BE') return 'MEDIUM'
  return 'LOW'
}

function requiresEvidenceToEvidenceStatus(args: { requiresEvidence: boolean }): EvidenceStatusCode {
  return args.requiresEvidence ? 'NOT_SUBMITTED' : 'APPROVED'
}

export function generateWbsFromTemplate(args: {
  template: WbsTemplate
  projectType: WbsProjectType
  startISO: string
  team: TeamConfig
}): WbsRowTask[] {
  // MVPでは template 内の projectType を信頼し、指定 projectType はフィルタに使う
  const template = args.template
  const flattened = template.phases.flatMap((p) => p.tasks)

  // タスクID（自動採番）はフラット化順で確定してから dependsOn を紐付ける
  const idByTemplateTaskId = new Map<string, string>()
  flattened.forEach((t, idx) => {
    idByTemplateTaskId.set(t.id, `WBS-${args.projectType}-${String(idx + 1).padStart(3, '0')}`)
  })

  const dependsResolvedIdsByTemplateTaskId = new Map<string, string[]>()
  flattened.forEach((t) => {
    dependsResolvedIdsByTemplateTaskId.set(
      t.id,
      t.dependsOn.map((depId) => idByTemplateTaskId.get(depId)!).filter(Boolean),
    )
  })

  const computedDatesByTemplateTaskId = new Map<string, { startDate: string; endDate: string }>()

  const startBusinessISO = normalizeStartToBusinessDay(args.startISO)

  // 簡易な生成: deps が解決できるまで回す（タスク数はMVP想定で少ないため）
  const pending = new Set(flattened.map((t) => t.id))
  let guard = 0
  while (pending.size > 0) {
    guard++
    if (guard > 200) throw new Error('テンプレート生成に失敗: 依存解決が完了しません')

    for (const t of flattened) {
      if (!pending.has(t.id)) continue

      const deps = t.dependsOn
      const allDepsDone = deps.every((depId) => computedDatesByTemplateTaskId.has(depId))
      if (!allDepsDone) continue

      // deps が複数の場合は「最も遅い依存の終了日」ベースにする
      const latestDepEndISO = deps
        .map((depId) => computedDatesByTemplateTaskId.get(depId)!.endDate)
        .sort()
        .slice(-1)[0]

      const computedStart = deps.length === 0 ? startBusinessISO : addNextBusinessDayAfter(latestDepEndISO)
      const computedEnd = addBusinessDaysInclusive(computedStart, t.defaultDuration)

      computedDatesByTemplateTaskId.set(t.id, {
        startDate: computedStart,
        endDate: computedEnd,
      })
      pending.delete(t.id)
    }
  }

  // 出力タスク
  const teamPM = args.team.PM
  return flattened.map((t, idx) => {
    const id = idByTemplateTaskId.get(t.id)!
    const dates = computedDatesByTemplateTaskId.get(t.id)!
    const priority = roleToPriority({ role: t.role, requiresEvidence: t.requiresEvidence })
    const evidenceStatus = requiresEvidenceToEvidenceStatus({ requiresEvidence: t.requiresEvidence })

    return {
      id,
      taskName: t.name,
      priority,
      owner: teamPM,
      assignee: args.team[t.role],
      startDate: dates.startDate,
      endDate: dates.endDate,
      deadline: dates.endDate,
      progress: 0,
      notes: '',
      evidenceStatus,
      evidenceUrls: [],
      ticketNo: `PRQJ-${String(idx + 1).padStart(3, '0')}`,
      dependsOnIds: dependsResolvedIdsByTemplateTaskId.get(t.id) ?? [],
      requiresEvidence: t.requiresEvidence,
      adminApprovedCompletion: false,
    }
  })
}

