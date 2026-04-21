import type { RefObject } from 'react'
import { GANTT_CELL_WIDTH, WBS_HEADER_HEIGHT, WBS_ROW_HEIGHT } from '../constants'
import { buildGanttDateCells, buildMonthGroups, getProgressBarColor, getTodayLineLeft } from '../selectors'
import type { Task } from '../types'
import { getTaskBarSpan, getTaskBarStartIndex } from '../utils/gantt'

type Props = {
  tasks: Task[]
  today: string
  ganttStartDate: string
  ganttEndDate: string
  selectedTaskId: string | null
  headerRef: RefObject<HTMLDivElement | null>
  bodyRef: RefObject<HTMLDivElement | null>
  onSelectTask: (taskId: string) => void
}

export function WbsGanttPane(props: Props) {
  const cells = buildGanttDateCells(props.ganttStartDate, props.ganttEndDate, props.today)
  const monthGroups = buildMonthGroups(cells)
  const axisWidth = Math.max(cells.length * GANTT_CELL_WIDTH, 2200)
  const todayLineLeft = getTodayLineLeft(cells, GANTT_CELL_WIDTH)

  return (
    <section className="flex h-full min-w-0 flex-col rounded-xl border border-slateInk/60 bg-slateInk/10">
      <div ref={props.headerRef} className="overflow-x-auto overflow-y-hidden border-b border-slateInk/60">
        <div className="relative min-w-max" style={{ width: axisWidth, height: WBS_HEADER_HEIGHT }}>
          {todayLineLeft >= 0 ? (
            <div className="absolute top-0 bottom-0 z-10 w-px bg-amber-400" style={{ left: todayLineLeft }} />
          ) : null}

          <div className="grid h-[26px]" style={{ gridTemplateColumns: `repeat(${cells.length}, ${GANTT_CELL_WIDTH}px)` }}>
            {monthGroups.map((group, idx) => {
              const start = monthGroups.slice(0, idx).reduce((sum, item) => sum + item.span, 0)
              return (
                <div key={`${group.label}-${start}`} className="border-b border-slateInk/60 text-center text-[11px] font-semibold text-slate-200" style={{ gridColumn: `${start + 1} / span ${group.span}` }}>
                  {group.label}
                </div>
              )
            })}
          </div>
          <div className="grid h-[24px]" style={{ gridTemplateColumns: `repeat(${cells.length}, ${GANTT_CELL_WIDTH}px)` }}>
            {cells.map((cell) => (
              <div key={`day-${cell.date}`} className={`border-r border-slateInk/25 text-center text-[11px] ${cell.isWeekend ? 'bg-slate-600/20 text-slate-300' : 'text-slate-200'}`}>
                {cell.day}
              </div>
            ))}
          </div>
          <div className="grid h-[22px]" style={{ gridTemplateColumns: `repeat(${cells.length}, ${GANTT_CELL_WIDTH}px)` }}>
            {cells.map((cell) => (
              <div key={`wd-${cell.date}`} className={`border-r border-slateInk/20 text-center text-[11px] ${cell.isWeekend ? 'bg-slate-600/20 text-slate-300' : 'text-slate-300'}`}>
                {cell.weekdayLabel}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div ref={props.bodyRef} className="flex-1 min-h-0 overflow-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="relative min-w-max" style={{ width: axisWidth }}>
          {props.tasks.map((task) => {
            const startIndex = Math.max(0, getTaskBarStartIndex(task, cells))
            const span = getTaskBarSpan(task, cells)
            const left = startIndex * GANTT_CELL_WIDTH + 1
            const width = Math.max(1, span * GANTT_CELL_WIDTH - 2)
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => props.onSelectTask(task.id)}
                className={`relative block w-full border-b border-slateInk/20 ${props.selectedTaskId === task.id ? 'bg-blue-500/10' : ''}`}
                style={{ height: WBS_ROW_HEIGHT }}
              >
                {todayLineLeft >= 0 ? (
                  <div className="absolute top-0 bottom-0 z-10 w-px bg-amber-400" style={{ left: todayLineLeft }} />
                ) : null}
                <div
                  className="absolute rounded-[6px]"
                  style={{
                    left,
                    top: (WBS_ROW_HEIGHT - 10) / 2,
                    width,
                    height: 10,
                    background: getProgressBarColor(task, props.today),
                  }}
                />
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
