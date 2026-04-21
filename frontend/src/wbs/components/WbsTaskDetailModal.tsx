import { createPortal } from 'react-dom'
import type { WbsRowTask } from '../types'
import { computeCompletionCheck } from '../utils/completion'
import {
  evidenceStatusChipClass,
  evidenceStatusLabel,
  priorityChipClass,
  priorityLabel,
  statusBadgeClass,
  statusBadgeLabel,
} from '../utils/status'

type Props = {
  open: boolean
  task: WbsRowTask | null
  tasks: WbsRowTask[]
  todayISO: string
  onClose: () => void
}

export function WbsTaskDetailModal(props: Props) {
  if (!props.open || !props.task) return null

  const check = computeCompletionCheck({ task: props.task, tasks: props.tasks, todayISO: props.todayISO })
  const t = props.task

  return createPortal(
    <div className="fixed inset-0 z-[110]">
      <button type="button" className="absolute inset-0 bg-black/60" onClick={props.onClose} aria-label="Close task detail overlay" />
      <div className="relative mx-auto mt-10 w-[min(960px,90vw)] max-h-[85vh] overflow-hidden rounded-2xl border border-slateInk/60 bg-slateInk/10 shadow-soft">
        <div className="flex items-center justify-between border-b border-slateInk/60 bg-[#1E293B] px-4 py-3">
          <div>
            <div className="text-base font-semibold text-slate-100">{t.taskName}</div>
            <div className="mt-1 text-xs text-slate-300">{t.id}</div>
          </div>
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-md bg-white/5 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-white/10 hover:bg-white/10"
          >
            閉じる
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-4">
          <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-slateNavy/40 p-3">
            <div className="text-sm font-semibold text-slate-100">概要</div>
            <div className="mt-3 grid gap-2 text-sm text-slate-200">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">優先度</span>
                <span className={`rounded-full border px-2 py-1 text-xs ${priorityChipClass(t.priority)}`}>
                  {priorityLabel(t.priority)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">責任者 / 実施者</span>
                <span className="text-right">
                  {t.owner} / {t.assignee}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">期間</span>
                <span className="text-right">
                  {t.startDate} 〜 {t.endDate}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">進捗率</span>
                <span className="text-right">{Math.round(t.progress * 100)}%</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">期限</span>
                <span className="text-right">{t.deadline}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">Evidence</span>
                <span className={`rounded-full border px-2 py-1 text-xs ${evidenceStatusChipClass(t.evidenceStatus)}`}>
                  {evidenceStatusLabel(t.evidenceStatus)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">チケットNo</span>
                <span className="text-right">{t.ticketNo}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slateNavy/40 p-3">
            <div className="text-sm font-semibold text-slate-100">完了条件</div>
            <div className="mt-3">
              <div className="flex items-center gap-2">
                <span className={`rounded-full border px-2 py-1 text-xs ${statusBadgeClass(check.statusCode)}`}>
                  {statusBadgeLabel(check.statusCode)}
                </span>
                <span
                  className={[
                    'rounded-full border px-2 py-1 text-xs',
                    check.canComplete ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200' : 'border-amber-400/60 bg-amber-400/10 text-amber-200',
                  ].join(' ')}
                >
                  {check.canComplete ? '完了可' : '完了不可'}
                </span>
              </div>

              <div className="mt-3 text-sm text-slate-200">
                <div className="mb-2 text-xs font-semibold text-slate-300">チェックリスト</div>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <span className={check.backlogDone ? 'text-emerald-200' : 'text-red-200'}>{check.backlogDone ? '✔' : '✖'}</span>
                    <span>Backlog完了</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className={check.evidenceOk ? 'text-emerald-200' : 'text-amber-200'}>{check.evidenceOk ? '✔' : '✖'}</span>
                    <span>Evidence（証跡URL）登録</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className={check.preOk ? 'text-emerald-200' : 'text-red-200'}>{check.preOk ? '✔' : '✖'}</span>
                    <span>前工程完了</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className={check.adminApprovedCompletion ? 'text-emerald-200' : 'text-amber-200'}>{check.adminApprovedCompletion ? '✔' : '✖'}</span>
                    <span>管理者承認（例外完了）</span>
                  </li>
                </ul>

                {check.canComplete ? (
                  <div className="mt-3 text-xs text-emerald-200/90">このタスクは完了可能です。</div>
                ) : (
                  <div className="mt-3 text-xs text-amber-200/90">完了できない条件があります（詳細は右上の完了不可表示）。</div>
                )}
              </div>

              <div className="mt-4 rounded-lg border border-slateInk/60 bg-[#0b1220] p-3">
                <div className="text-xs font-semibold text-slate-300">備考</div>
                <div className="mt-2 text-sm text-slate-200">{t.notes ?? '—'}</div>
              </div>
            </div>
          </div>
          </div>

          <div className="mt-4 rounded-xl bg-slateNavy/40 p-3">
            <div className="text-sm font-semibold text-slate-100">Evidence一覧</div>
            {t.evidenceUrls.length === 0 ? (
              <div className="mt-2 text-sm text-slate-300">登録されたEvidenceはありません。</div>
            ) : (
              <ul className="mt-2 space-y-2">
                {t.evidenceUrls.map((url, idx) => (
                  <li key={`${t.id}-evidence-${idx}`} className="rounded-md border border-slateInk/60 bg-[#0b1220] px-3 py-2">
                    <a href={url} target="_blank" rel="noreferrer" className="break-all text-sm text-blue-200 underline-offset-2 hover:underline">
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="border-t border-slateInk/60 bg-slateInk/5 px-4 py-3">
          <div className="text-xs text-slate-300">MVP: Backlog / Evidence の紐付けはモックデータベースです。</div>
        </div>
      </div>
    </div>,
    document.body
  )
}

