import { useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import type { StatusCode, WbsRowTask } from '../types'
import { computeWbsStatus } from '../utils/status'
import { parseISODateToUtc, DAY_MS, isWeekend, weekdayJP, getDateRangeInclusive } from '../utils/date'
import { GANTT_DAY_COL_WIDTH, GANTT_END_ISO, GANTT_START_ISO, WBS_HEADER_HEIGHT, WBS_ROW_HEIGHT } from '../constants'

import type { EvidenceStatusCode } from '../types'

const BAR_HEIGHT = 10
function statusToBarBg(code: StatusCode): string {
  switch (code) {
    case 'DONE':
      return '#27AE60'
    case 'IN_PROGRESS':
      return '#2F80ED'
    case 'DELAYED':
      return '#EB5757'
    case 'TODO':
    default:
      return '#D9D9D9'
  }
}

function evidenceToBarBorder(evidenceStatus: EvidenceStatusCode): string | null {
  if (evidenceStatus === 'NOT_SUBMITTED') return '#F59E0B'
  return null
}

export function WbsGantt(props: {
  tasks: WbsRowTask[]
  todayISO: string
  scrollRef?: RefObject<HTMLDivElement | null>
  selectedTaskId?: string | null
  onSelectTask?: (taskId: string) => void
}) {
  const effectiveTodayISO = props.todayISO

  const scrollRef: RefObject<HTMLDivElement | null> = props.scrollRef ?? useRef<HTMLDivElement | null>(null)

  const days = useMemo(() => {
    const range = getDateRangeInclusive(GANTT_START_ISO, GANTT_END_ISO)
    return range.map((iso, idx) => {
      const d = parseISODateToUtc(iso)
      return {
        iso,
        index: idx,
        weekday: weekdayJP(d),
        isWeekend: isWeekend(d),
      }
    })
  }, [])

  const axisWidth = days.length * GANTT_DAY_COL_WIDTH

  const todayIndex = useMemo(() => {
    const today = parseISODateToUtc(effectiveTodayISO)
    const start = parseISODateToUtc(GANTT_START_ISO)
    return Math.floor((today.getTime() - start.getTime()) / DAY_MS)
  }, [effectiveTodayISO])

  const monthSegments = useMemo(() => {
    const segments: Array<{ month: string; startIdx: number; span: number }> = []
    let cursor = days[0]
    let currentMonth = cursor.iso.slice(5, 7) // MM
    let segStart = 0
    for (let i = 0; i < days.length; i++) {
      const mm = days[i].iso.slice(5, 7)
      if (mm !== currentMonth) {
        segments.push({
          month: `${Number(currentMonth)}月`,
          startIdx: segStart,
          span: i - segStart,
        })
        currentMonth = mm
        segStart = i
      }
    }
    segments.push({
      month: `${Number(currentMonth)}月`,
      startIdx: segStart,
      span: days.length - segStart,
    })
    return segments
  }, [days])

  const headerCss = useMemo(() => {
    return {
      width: axisWidth,
      height: WBS_HEADER_HEIGHT,
      gridTemplateColumns: `repeat(${days.length}, ${GANTT_DAY_COL_WIDTH}px)`,
    }
  }, [days.length, axisWidth])

  return (
    <section className="flex min-w-[520px] flex-1 items-stretch rounded-xl border border-slateInk/60 bg-slateInk/10">
      <div className="w-full">
        <div
          ref={scrollRef}
          className="h-full overflow-y-auto overflow-x-auto"
          style={{ minWidth: axisWidth }}
        >
          <div className="min-w-max">
            <div style={{ width: axisWidth }} className="relative">
              {/* ヘッダー：3段（月 / 日付 / 曜日） */}
              <div className="sticky top-0 z-20" style={{ width: axisWidth, height: WBS_HEADER_HEIGHT, background: '#1E293B' }}>
                <div className="relative h-full">
                  {/* 今日ライン（ヘッダーを貫通） */}
                  {todayIndex >= 0 && todayIndex < days.length ? (
                    <div
                      className="absolute top-0 bottom-0 w-px"
                      style={{ left: todayIndex * GANTT_DAY_COL_WIDTH + GANTT_DAY_COL_WIDTH / 2, background: '#F2994A' }}
                    />
                  ) : null}

                  {/* Month row */}
                  <div className="grid items-center" style={{ ...headerCss, height: 26, gridTemplateRows: '26px' }}>
                    {monthSegments.map((seg) => (
                      <div
                        key={seg.month}
                        className="h-full border-b border-slateInk/60 text-center text-[11px] font-semibold text-slate-200"
                        style={{
                          gridColumn: `${seg.startIdx + 1} / span ${seg.span}`,
                        }}
                      >
                        {seg.month}
                      </div>
                    ))}
                  </div>

                  {/* Day number row */}
                  <div className="grid items-center" style={{ width: axisWidth, height: 24, gridTemplateColumns: `repeat(${days.length}, ${GANTT_DAY_COL_WIDTH}px)` }}>
                    {days.map((d) => (
                      <div
                        key={`day-${d.iso}`}
                        className={[
                          'h-full border-r border-slateInk/30 text-center text-[11px] font-semibold',
                          d.isWeekend ? 'bg-slate-600/25 text-slate-300/90' : 'bg-white/0 text-slate-200',
                        ].join(' ')}
                        style={{ borderBottom: '1px solid rgba(100,116,139,0.20)' }}
                      >
                        {Number(d.iso.slice(8, 10))}
                      </div>
                    ))}
                  </div>

                  {/* Weekday row */}
                  <div className="grid items-center" style={{ width: axisWidth, height: 22, gridTemplateColumns: `repeat(${days.length}, ${GANTT_DAY_COL_WIDTH}px)` }}>
                    {days.map((d) => (
                      <div
                        key={`w-${d.iso}`}
                        className={[
                          'h-full border-r border-slateInk/20 text-center text-[11px]',
                          d.isWeekend ? 'bg-slate-600/20 text-slate-300/90' : 'bg-white/0 text-slate-200/80',
                        ].join(' ')}
                      >
                        {d.weekday}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* body rows */}
              <div style={{ width: axisWidth }}>
                {props.tasks.map((t) => {
                  const statusCode = computeWbsStatus({ progress: t.progress, deadline: t.deadline, todayISO: effectiveTodayISO })
                  const barBg = statusToBarBg(statusCode)
                  const borderColor = evidenceToBarBorder(t.evidenceStatus)

                  const startIdx = (() => {
                    const start = parseISODateToUtc(t.startDate)
                    const axisStart = parseISODateToUtc(GANTT_START_ISO)
                    return Math.floor((start.getTime() - axisStart.getTime()) / DAY_MS)
                  })()
                  const endIdx = (() => {
                    const end = parseISODateToUtc(t.endDate)
                    const axisStart = parseISODateToUtc(GANTT_START_ISO)
                    return Math.floor((end.getTime() - axisStart.getTime()) / DAY_MS)
                  })()

                  return (
                    <div
                      key={t.id}
                      className="relative"
                      role={props.onSelectTask ? 'button' : undefined}
                      tabIndex={props.onSelectTask ? 0 : undefined}
                      onClick={() => props.onSelectTask?.(t.id)}
                      onKeyDown={(e) => {
                        if (props.onSelectTask && (e.key === 'Enter' || e.key === ' ')) props.onSelectTask(t.id)
                      }}
                      style={{
                        height: WBS_ROW_HEIGHT,
                        borderBottom: '1px solid rgba(100,116,139,0.12)',
                        background: props.selectedTaskId === t.id ? 'rgba(59,130,246,0.10)' : undefined,
                        cursor: props.onSelectTask ? 'pointer' : undefined,
                      }}
                    >
                      {/* weekend background（バーは平日だけ描画） */}
                      {days.map((d, idx) => {
                        if (!d.isWeekend) return null
                        return (
                          <div
                            key={`wk-${t.id}-${d.iso}`}
                            className="absolute top-0 bottom-0"
                            style={{ left: idx * GANTT_DAY_COL_WIDTH, width: GANTT_DAY_COL_WIDTH, background: 'rgba(100,116,139,0.20)' }}
                          />
                        )
                      })}

                      {/* today line */}
                      {todayIndex >= 0 && todayIndex < days.length ? (
                        <div
                          className="absolute top-0 bottom-0 w-px"
                          style={{
                            left: todayIndex * GANTT_DAY_COL_WIDTH + GANTT_DAY_COL_WIDTH / 2,
                            background: '#F2994A',
                            opacity: 0.95,
                          }}
                        />
                      ) : null}

                      {/* bar（日付軸との整合を優先して連続表示） */}
                      <div
                        className="absolute rounded-[6px]"
                        style={{
                          left: Math.max(0, startIdx) * GANTT_DAY_COL_WIDTH + 1,
                          top: (WBS_ROW_HEIGHT - BAR_HEIGHT) / 2,
                          width: Math.max(1, Math.min(days.length - 1, endIdx) - Math.max(0, startIdx) + 1) * GANTT_DAY_COL_WIDTH - 2,
                          height: BAR_HEIGHT,
                          background: barBg,
                          opacity: statusCode === 'TODO' ? 0.9 : 1,
                          border: borderColor ? `1px solid ${borderColor}` : undefined,
                        }}
                      />
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

