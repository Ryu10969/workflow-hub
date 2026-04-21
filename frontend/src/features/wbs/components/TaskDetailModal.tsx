import { createPortal } from 'react-dom'
import { buildCompletionChecklist, getEvidenceStatusLabel } from '../selectors'
import type { Task } from '../types'
import { getBusinessDaysBetween } from '../utils/dates'

type Props = {
  open: boolean
  task: Task | null
  onClose: () => void
}

export function TaskDetailModal(props: Props) {
  if (!props.open) return null

  if (!props.task) {
    return createPortal(
      <div className="fixed inset-0 z-[110]">
        <button type="button" aria-label="Close task detail" className="absolute inset-0 bg-black/60" onClick={props.onClose} />
        <div className="relative mx-auto mt-10 w-[min(640px,90vw)] rounded-2xl border border-slateInk/60 bg-slateInk/10 p-5 shadow-soft">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <div className="text-lg font-semibold text-slate-100">タスク詳細</div>
              <div className="text-xs text-slate-300">選択中のタスク情報を取得できませんでした</div>
            </div>
            <button type="button" onClick={props.onClose} className="rounded-md bg-white/5 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-white/10">
              閉じる
            </button>
          </div>
          <div className="rounded-xl bg-slateNavy/40 p-3 text-sm text-slate-200">タスクが見つかりません。タスク一覧から再選択してください。</div>
        </div>
      </div>,
      document.body
    )
  }

  const task = props.task
  const checklist = buildCompletionChecklist(task)

  return createPortal(
    <div className="fixed inset-0 z-[110]">
      <button type="button" aria-label="Close task detail" className="absolute inset-0 bg-black/60" onClick={props.onClose} />
      <div className="relative mx-auto mt-10 w-[min(920px,90vw)] max-h-[85vh] overflow-auto rounded-2xl border border-slateInk/60 bg-slateInk/10 p-5 shadow-soft">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <div className="text-lg font-semibold text-slate-100">{task.taskName}</div>
            <div className="text-xs text-slate-300">{task.id}</div>
          </div>
          <button type="button" onClick={props.onClose} className="rounded-md bg-white/5 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-white/10">
            閉じる
          </button>
        </div>
        <div className="grid gap-4 text-sm text-slate-200 md:grid-cols-2">
          <div className="space-y-2 rounded-xl bg-slateNavy/40 p-3">
            <div>責任者 / 実施者: {task.owner} / {task.assignee}</div>
            <div>開始日 / 終了日: {task.startDate} / {task.endDate}</div>
            <div>期限: {task.deadline}</div>
            <div>期間: {getBusinessDaysBetween(task.startDate, task.endDate)}日</div>
            <div>チケット番号: {task.ticketNo}</div>
            <div>Evidence: {getEvidenceStatusLabel(task.evidenceStatus)}</div>
            <div>進捗率: {Math.round(task.progress * 100)}%</div>
            <div>備考: {task.notes || '—'}</div>
          </div>
          <div className="space-y-2 rounded-xl bg-slateNavy/40 p-3">
            <div>{checklist.backlogDone ? '✔' : '✖'} Backlog DONE</div>
            <div>{checklist.evidenceReady ? '✔' : '✖'} Evidence登録</div>
            <div>{checklist.previousPhaseDone ? '✔' : '✖'} 前工程完了</div>
            <div>{checklist.managerApproved ? '✔' : '✖'} 管理者承認</div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
