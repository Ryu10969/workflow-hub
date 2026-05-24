import { useEffect, useMemo, useReducer, useRef } from 'react'
import { MIN_PANE_WIDTH } from '../constants'
import { autoDraftForm, initialTasks, project, templates } from '../mockData'
import { createInitialWbsState, wbsReducer } from '../reducer'
import { selectSelectedTask } from '../selectors'
import { AutoDraftModal } from './AutoDraftModal'
import { SplitDivider } from './SplitDivider'
import { TaskDetailModal } from './TaskDetailModal'
import { WbsGanttPane } from './WbsGanttPane'
import { WbsHeader } from './WbsHeader'
import { WbsTablePane } from './WbsTablePane'

type Props = {
  projectName: string
}

export function WbsPage(props: Props) {
  const [state, dispatch] = useReducer(
    wbsReducer,
    createInitialWbsState({
      project,
      tasks: initialTasks,
      autoDraftForm,
    })
  )

  const splitRootRef = useRef<HTMLDivElement | null>(null)
  const leftHeaderRef = useRef<HTMLDivElement | null>(null)
  const rightHeaderRef = useRef<HTMLDivElement | null>(null)
  const leftBodyRef = useRef<HTMLDivElement | null>(null)
  const rightBodyRef = useRef<HTMLDivElement | null>(null)
  const isSyncingYRef = useRef(false)
  const isSyncingLeftXRef = useRef(false)
  const isSyncingRightXRef = useRef(false)

  const selectedTask = useMemo(() => selectSelectedTask(state), [state])

  useEffect(() => {
    const root = splitRootRef.current
    if (!root) return
    const initialWidth = Math.floor(root.clientWidth * 0.6)
    const clamped = Math.max(MIN_PANE_WIDTH, Math.min(initialWidth, root.clientWidth - MIN_PANE_WIDTH))
    dispatch({ type: 'SET_LEFT_PANE_WIDTH', payload: { width: clamped } })
  }, [])

  useEffect(() => {
    const leftBody = leftBodyRef.current
    const rightBody = rightBodyRef.current
    if (!leftBody || !rightBody || !state.syncScrollEnabled) return

    const onLeftScroll = () => {
      if (isSyncingYRef.current) return
      if (leftBody.scrollTop === rightBody.scrollTop) return
      isSyncingYRef.current = true
      rightBody.scrollTop = leftBody.scrollTop
      requestAnimationFrame(() => {
        isSyncingYRef.current = false
      })
    }

    const onRightScroll = () => {
      if (isSyncingYRef.current) return
      if (rightBody.scrollTop === leftBody.scrollTop) return
      isSyncingYRef.current = true
      leftBody.scrollTop = rightBody.scrollTop
      requestAnimationFrame(() => {
        isSyncingYRef.current = false
      })
    }

    leftBody.addEventListener('scroll', onLeftScroll)
    rightBody.addEventListener('scroll', onRightScroll)
    return () => {
      leftBody.removeEventListener('scroll', onLeftScroll)
      rightBody.removeEventListener('scroll', onRightScroll)
    }
  }, [state.syncScrollEnabled])

  useEffect(() => {
    const leftHeader = leftHeaderRef.current
    const leftBody = leftBodyRef.current
    if (!leftHeader || !leftBody) return

    const onLeftBodyXScroll = () => {
      if (isSyncingLeftXRef.current) return
      isSyncingLeftXRef.current = true
      leftHeader.scrollLeft = leftBody.scrollLeft
      requestAnimationFrame(() => {
        isSyncingLeftXRef.current = false
      })
    }
    leftBody.addEventListener('scroll', onLeftBodyXScroll)
    return () => leftBody.removeEventListener('scroll', onLeftBodyXScroll)
  }, [])

  useEffect(() => {
    const rightHeader = rightHeaderRef.current
    const rightBody = rightBodyRef.current
    if (!rightHeader || !rightBody) return

    const onRightBodyXScroll = () => {
      if (isSyncingRightXRef.current) return
      isSyncingRightXRef.current = true
      rightHeader.scrollLeft = rightBody.scrollLeft
      requestAnimationFrame(() => {
        isSyncingRightXRef.current = false
      })
    }
    rightBody.addEventListener('scroll', onRightBodyXScroll)
    return () => rightBody.removeEventListener('scroll', onRightBodyXScroll)
  }, [])

  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      if (!state.isResizing) return
      const root = splitRootRef.current
      if (!root) return
      const rect = root.getBoundingClientRect()
      const next = event.clientX - rect.left
      const clamped = Math.max(MIN_PANE_WIDTH, Math.min(next, rect.width - MIN_PANE_WIDTH))
      dispatch({ type: 'SET_LEFT_PANE_WIDTH', payload: { width: clamped } })
    }

    const onMouseUp = () => {
      if (!state.isResizing) return
      dispatch({ type: 'END_RESIZE' })
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [state.isResizing])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <WbsHeader projectName={props.projectName} onOpenAutoDraft={() => dispatch({ type: 'OPEN_AUTO_DRAFT' })} />

      <div className="flex-1 min-h-0 w-full min-w-0">
        <div ref={splitRootRef} className="flex h-full min-w-0 items-stretch gap-0">
          <div className="h-full shrink-0" style={{ width: state.leftPaneWidth }}>
            <WbsTablePane
              tasks={state.tasks}
              today={state.today}
              selectedTaskId={state.selectedTaskId}
              headerRef={leftHeaderRef}
              bodyRef={leftBodyRef}
              onSelectTask={(taskId) => dispatch({ type: 'OPEN_TASK_DETAIL', payload: { taskId } })}
            />
          </div>

          <SplitDivider
            onStartResize={() => {
              dispatch({ type: 'START_RESIZE' })
              document.body.style.cursor = 'col-resize'
              document.body.style.userSelect = 'none'
            }}
          />

          <div className="h-full min-w-[520px] flex-1">
            <WbsGanttPane
              tasks={state.tasks}
              today={state.today}
              ganttStartDate={state.ganttStartDate}
              ganttEndDate={state.ganttEndDate}
              selectedTaskId={state.selectedTaskId}
              headerRef={rightHeaderRef}
              bodyRef={rightBodyRef}
              onSelectTask={(taskId) => dispatch({ type: 'OPEN_TASK_DETAIL', payload: { taskId } })}
            />
          </div>
        </div>
      </div>

      <TaskDetailModal
        open={state.isTaskDetailOpen}
        task={selectedTask}
        onClose={() => dispatch({ type: 'CLOSE_TASK_DETAIL' })}
      />

      <AutoDraftModal
        open={state.isAutoDraftOpen}
        form={state.autoDraftForm}
        templates={templates}
        dispatch={dispatch}
        onClose={() => dispatch({ type: 'CLOSE_AUTO_DRAFT' })}
      />
    </div>
  )
}
