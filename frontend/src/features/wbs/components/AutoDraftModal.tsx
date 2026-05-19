import type { Dispatch } from 'react'
import { createPortal } from 'react-dom'
import type { WbsAction } from '../reducer'
import type { AutoDraftForm, Task, TeamMember, WbsTemplate } from '../types'
import { addDays, isWeekend } from '../utils/dates'

type Props = {
  open: boolean
  form: AutoDraftForm
  templates: WbsTemplate[]
  dispatch: Dispatch<WbsAction>
  onClose: () => void
}

function addBusinessDays(startDate: string, businessDays: number): string {
  let cursor = startDate
  let count = 0
  while (count < businessDays) {
    if (!isWeekend(cursor)) count++
    if (count >= businessDays) break
    cursor = addDays(cursor, 1)
  }
  return cursor
}

function nextBusinessDay(date: string): string {
  let cursor = addDays(date, 1)
  while (isWeekend(cursor)) cursor = addDays(cursor, 1)
  return cursor
}

function generateTasksFromTemplate(form: AutoDraftForm, template: WbsTemplate): Task[] {
  const memberByRole = new Map(form.members.map((member) => [member.role, member.name]))
  let cursor = form.startDate
  const tasks: Task[] = []
  let sequence = 1

  for (const phase of template.phases) {
    for (const sourceTask of phase.tasks) {
      const startDate = cursor
      const endDate = addBusinessDays(startDate, sourceTask.defaultDuration)
      tasks.push({
        id: `WBS-${String(sequence).padStart(3, '0')}`,
        taskName: sourceTask.name,
        priority: sourceTask.requiresEvidence ? 'HIGH' : 'MEDIUM',
        owner: memberByRole.get('PM') ?? '未設定',
        assignee: memberByRole.get(sourceTask.role) ?? '未設定',
        startDate,
        endDate,
        deadline: endDate,
        evidenceStatus: sourceTask.requiresEvidence ? 'NOT_SUBMITTED' : 'APPROVED',
        ticketNo: `PRQJ-${String(sequence).padStart(3, '0')}`,
        progress: 0,
        notes: `${phase.name} / auto-generated`,
      })
      cursor = nextBusinessDay(endDate)
      sequence += 1
    }
  }

  return tasks
}

function updateMemberName(members: TeamMember[], targetId: string, name: string): TeamMember[] {
  return members.map((member) => (member.id === targetId ? { ...member, name } : member))
}

export function AutoDraftModal(props: Props) {
  if (!props.open) return null

  const selectedTemplate = props.templates.find((template) => template.projectType === props.form.projectType) ?? null

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <button type="button" aria-label="Close auto draft" className="absolute inset-0 bg-black/60" onClick={props.onClose} />
      <div className="relative flex w-full max-w-[960px] max-h-[85vh] flex-col overflow-hidden rounded-2xl border border-slateInk/60 bg-slateInk/10 shadow-soft">
        <div className="flex items-center justify-between border-b border-slateInk/60 bg-[#1E293B] px-6 py-4">
          <div>
            <div className="text-lg font-semibold text-slate-100">Auto Draft from Template</div>
            <div className="text-xs text-slate-300">テンプレートからWBSを自動生成</div>
          </div>
          <button type="button" onClick={props.onClose} className="rounded-md bg-white/5 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-white/10">
            閉じる
          </button>
        </div>

        <div className="space-y-4 overflow-auto p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="mb-1 text-xs text-slate-300">projectType</div>
              <select
                value={props.form.projectType}
                onChange={(e) => props.dispatch({ type: 'SET_AUTO_DRAFT_PROJECT_TYPE', payload: { projectType: e.target.value as AutoDraftForm['projectType'] } })}
                className="w-full rounded-md bg-[#0b1220] px-3 py-2 text-sm text-slate-100 ring-1 ring-white/10"
              >
                {props.templates.map((template) => (
                  <option key={template.id} value={template.projectType}>
                    {template.projectType}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="mb-1 text-xs text-slate-300">startDate</div>
              <input
                type="date"
                value={props.form.startDate}
                onChange={(e) => props.dispatch({ type: 'SET_AUTO_DRAFT_START_DATE', payload: { startDate: e.target.value } })}
                className="w-full rounded-md bg-[#0b1220] px-3 py-2 text-sm text-slate-100 ring-1 ring-white/10"
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {props.form.members.map((member) => (
              <div key={member.id}>
                <div className="mb-1 text-xs text-slate-300">{member.role}</div>
                <input
                  value={member.name}
                  onChange={(e) =>
                    props.dispatch({
                      type: 'SET_AUTO_DRAFT_MEMBERS',
                      payload: { members: updateMemberName(props.form.members, member.id, e.target.value) },
                    })
                  }
                  className="w-full rounded-md bg-[#0b1220] px-3 py-2 text-sm text-slate-100 ring-1 ring-white/10"
                />
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slateNavy/40 p-4">
            <div className="mb-2 text-sm font-semibold text-slate-100">Template Preview</div>
            <div className="space-y-3">
              {(selectedTemplate?.phases ?? []).map((phase) => (
                <div key={phase.id}>
                  <div className="mb-1 text-xs font-semibold text-slate-200">{phase.name}</div>
                  <div className="space-y-1">
                    {phase.tasks.map((task) => (
                      <div key={task.id} className="rounded-md border border-slateInk/60 bg-[#0b1220] px-3 py-2 text-xs text-slate-200">
                        {task.id} / {task.name}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slateInk/60 bg-slateInk/80 px-6 py-4">
          <button type="button" onClick={props.onClose} className="rounded-md bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10">
            キャンセル
          </button>
          <button
            type="button"
            onClick={() => {
              if (!selectedTemplate) return
              const generated = generateTasksFromTemplate(props.form, selectedTemplate)
              props.dispatch({ type: 'GENERATE_WBS_FROM_TEMPLATE', payload: { tasks: generated } })
            }}
            className="rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-400"
          >
            生成
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
