import { useMemo } from 'react'
import type { RefObject } from 'react'
import type { WbsRowTask } from '../types'
import { computeCompletionCheck } from '../utils/completion'
import { getBusinessDaysCount } from '../utils/businessDays'
import { WBS_HEADER_HEIGHT, WBS_ROW_HEIGHT } from '../constants'
import {
  evidenceStatusChipClass,
  evidenceStatusLabel,
  priorityChipClass,
  priorityLabel,
  statusBadgeClass,
  statusBadgeLabel,
} from '../utils/status'

const COL_WIDTHS = {
  id: 140,
  name: 360,
  priority: 100,
  owner: 130,
  assignee: 140,
  start: 120,
  end: 120,
  deadline: 120,
  duration: 110,
  evidence: 160,
  ticketNo: 110,
  progress: 180,
  status: 150,
  notes: 260,
} as const

export function WbsTable(props: {
  tasks: WbsRowTask[]
  todayISO: string
  selectedTaskId: string | null
  onSelectTask: (taskId: string) => void
  scrollRef?: RefObject<HTMLDivElement | null>
}) {
  const gridTemplateColumns = useMemo(() => {
    const order = [
      COL_WIDTHS.id,
      COL_WIDTHS.name,
      COL_WIDTHS.priority,
      COL_WIDTHS.owner,
      COL_WIDTHS.assignee,
      COL_WIDTHS.start,
      COL_WIDTHS.end,
      COL_WIDTHS.deadline,
      COL_WIDTHS.duration,
      COL_WIDTHS.evidence,
      COL_WIDTHS.ticketNo,
      COL_WIDTHS.progress,
      COL_WIDTHS.status,
      COL_WIDTHS.notes,
    ]
    return order.map((w) => `${w}px`).join(' ')
  }, [])

  const totalWidth = Object.values(COL_WIDTHS).reduce((a, b) => a + b, 0)

  return (
    <section className="h-full w-full min-w-0 rounded-xl border border-slateInk/60 bg-slateInk/10">
      <div className="h-full min-h-0 overflow-hidden">
        <div
          ref={props.scrollRef}
          className="h-full overflow-x-auto overflow-y-auto"
          style={{ scrollbarGutter: 'stable' }}
        >
          <div className="min-w-[1600px]" style={{ minWidth: Math.max(1600, totalWidth) }}>
            <div
              className="sticky top-0 z-10"
              style={{
                height: WBS_HEADER_HEIGHT,
                background: '#1E293B',
                borderBottom: '1px solid rgba(100,116,139,0.35)',
              }}
            >
              <div
                className="grid items-center gap-1 px-2 text-[11px] font-semibold text-slate-200"
                style={{ gridTemplateColumns: gridTemplateColumns }}
              >
                <div className="truncate">Task ID</div>
                <div className="truncate">Task Name</div>
                <div className="truncate">優先度</div>
                <div className="truncate">責任者</div>
                <div className="truncate">実施者</div>
                <div className="truncate">開始日</div>
                <div className="truncate">終了日</div>
                <div className="truncate">期限</div>
                <div className="truncate">期間</div>
                <div className="truncate">Evidence</div>
                <div className="truncate">チケットNo</div>
                <div className="truncate">進捗状況</div>
                <div className="truncate">状態</div>
                <div className="truncate">備考</div>
              </div>
            </div>

            <div>
              {props.tasks.map((t) => {
              const check = computeCompletionCheck({ task: t, tasks: props.tasks, todayISO: props.todayISO })
              const progressPct = Math.round(t.progress * 100)
              const selected = props.selectedTaskId === t.id

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => props.onSelectTask(t.id)}
                  className={[
                    'group w-full text-left',
                    selected ? 'bg-blue-500/10 ring-1 ring-blue-500/30' : 'hover:bg-slate-900/20',
                  ].join(' ')}
                  style={{ height: WBS_ROW_HEIGHT }}
                >
                  <div className="grid items-center gap-1 px-2 text-[12px] text-slate-200" style={{ gridTemplateColumns }}>
                    <div className="truncate font-semibold text-slate-100">{t.id}</div>

                    <div className="truncate">{t.taskName}</div>

                    <div className="truncate">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] ${priorityChipClass(t.priority)}`}>
                        {priorityLabel(t.priority)}
                      </span>
                    </div>

                    <div className="truncate text-slate-300">{t.owner}</div>
                    <div className="truncate text-slate-300">{t.assignee}</div>

                    <div className="truncate text-slate-300">{t.startDate}</div>
                    <div className="truncate text-slate-300">{t.endDate}</div>
                    <div className="truncate text-slate-300">{t.deadline}</div>

                    <div className="truncate text-slate-300">
                      {getBusinessDaysCount(t.startDate, t.endDate)}日
                    </div>

                    <div className="truncate">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] ${evidenceStatusChipClass(t.evidenceStatus)}`}>
                        {evidenceStatusLabel(t.evidenceStatus)}
                      </span>
                    </div>

                    <div className="truncate text-slate-300">{t.ticketNo}</div>

                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded bg-slateInk/50">
                          <div
                            className={`h-full ${check.statusCode === 'DONE' ? 'bg-emerald-500' : check.statusCode === 'DELAYED' ? 'bg-red-500' : check.statusCode === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-slate-400'}`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="w-10 text-right text-[11px] text-slate-300">{progressPct}%</div>
                      </div>
                    </div>

                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] ${statusBadgeClass(check.statusCode)}`}>
                          {statusBadgeLabel(check.statusCode)}
                        </span>
                        {check.statusCode === 'DONE' && !check.canComplete ? (
                          <span className="rounded-full border border-amber-400/60 bg-amber-400/10 px-2 py-0.5 text-[11px] text-amber-200">
                            完了不可
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="truncate text-slate-400">{t.notes ?? ''}</div>
                  </div>
                </button>
              )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

