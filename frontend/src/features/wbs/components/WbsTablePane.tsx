import type { RefObject } from 'react'
import { WBS_HEADER_HEIGHT, WBS_ROW_HEIGHT } from '../constants'
import {
  getDerivedTaskStatus,
  getEvidenceStatusColor,
  getEvidenceStatusLabel,
  getPriorityLabel,
  getProgressBarColor,
  getTaskStatusColor,
  getTaskStatusLabel,
} from '../selectors'
import type { Task } from '../types'
import { getBusinessDaysBetween } from '../utils/dates'

const TABLE_COLS = [
  { key: 'id', label: 'Task ID', width: 140 },
  { key: 'taskName', label: 'Task Name', width: 340 },
  { key: 'priority', label: '優先度', width: 110 },
  { key: 'owner', label: '責任者', width: 130 },
  { key: 'assignee', label: '実施者', width: 130 },
  { key: 'startDate', label: '開始日', width: 120 },
  { key: 'endDate', label: '終了日', width: 120 },
  { key: 'deadline', label: '期限', width: 120 },
  { key: 'duration', label: '期間', width: 90 },
  { key: 'evidence', label: 'Evidence', width: 140 },
  { key: 'ticketNo', label: 'チケットNo', width: 110 },
  { key: 'progress', label: '進捗状況', width: 140 },
  { key: 'status', label: '状態', width: 140 },
  { key: 'notes', label: '備考', width: 220 },
] as const

type Props = {
  tasks: Task[]
  today: string
  selectedTaskId: string | null
  headerRef: RefObject<HTMLDivElement | null>
  bodyRef: RefObject<HTMLDivElement | null>
  onSelectTask: (taskId: string) => void
}

export function WbsTablePane(props: Props) {
  const templateColumns = TABLE_COLS.map((col) => `${col.width}px`).join(' ')

  return (
    <section className="flex h-full w-full min-w-0 flex-col rounded-xl border border-slateInk/60 bg-slateInk/10">
      <div ref={props.headerRef} className="overflow-x-auto overflow-y-hidden border-b border-slateInk/60">
        <div className="grid min-w-[1900px] items-center px-2 text-[11px] font-semibold text-slate-200" style={{ height: WBS_HEADER_HEIGHT, gridTemplateColumns: templateColumns }}>
          {TABLE_COLS.map((col) => (
            <div key={col.key} className="truncate">
              {col.label}
            </div>
          ))}
        </div>
      </div>
      <div ref={props.bodyRef} className="flex-1 min-h-0 overflow-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="min-w-[1900px]">
          {props.tasks.map((task) => {
            const status = getDerivedTaskStatus(task, props.today)
            const progressPct = Math.round(task.progress * 100)
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => props.onSelectTask(task.id)}
                className={`grid w-full items-center px-2 text-left text-[12px] text-slate-200 ${props.selectedTaskId === task.id ? 'bg-blue-500/15' : 'hover:bg-slate-900/20'}`}
                style={{ height: WBS_ROW_HEIGHT, gridTemplateColumns: templateColumns }}
              >
                <div className="truncate font-semibold">{task.id}</div>
                <div className="truncate">{task.taskName}</div>
                <div>{getPriorityLabel(task.priority)}</div>
                <div className="truncate">{task.owner}</div>
                <div className="truncate">{task.assignee}</div>
                <div className="truncate">{task.startDate}</div>
                <div className="truncate">{task.endDate}</div>
                <div className="truncate">{task.deadline}</div>
                <div className="truncate">{getBusinessDaysBetween(task.startDate, task.endDate)}日</div>
                <div>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] ${getEvidenceStatusColor(task.evidenceStatus)}`}>
                    {getEvidenceStatusLabel(task.evidenceStatus)}
                  </span>
                </div>
                <div className="truncate">{task.ticketNo}</div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-20 overflow-hidden rounded bg-slateInk/50">
                    <div className="h-full" style={{ width: `${progressPct}%`, background: getProgressBarColor(task, props.today) }} />
                  </div>
                  <span className="text-[11px]">{progressPct}%</span>
                </div>
                <div>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] ${getTaskStatusColor(status)}`}>{getTaskStatusLabel(status)}</span>
                </div>
                <div className="truncate text-slate-400">{task.notes}</div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
