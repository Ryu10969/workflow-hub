import {
  DEFAULT_GANTT_END_DATE,
  DEFAULT_GANTT_START_DATE,
  DEFAULT_LEFT_PANE_WIDTH,
  WBS_TODAY,
} from './constants'
import type { AutoDraftForm, Project, ProjectType, Task, TeamMember } from './types'

export interface WbsState {
  project: Project | null
  tasks: Task[]
  selectedTaskId: string | null
  isTaskDetailOpen: boolean
  isAutoDraftOpen: boolean
  leftPaneWidth: number
  isResizing: boolean
  syncScrollEnabled: boolean
  isScrollSyncing: boolean
  autoDraftForm: AutoDraftForm
  ganttStartDate: string
  ganttEndDate: string
  today: string
}

export type WbsAction =
  | { type: 'INIT_PROJECT'; payload: Project }
  | { type: 'INIT_TASKS'; payload: Task[] }
  | { type: 'OPEN_TASK_DETAIL'; payload: { taskId: string } }
  | { type: 'CLOSE_TASK_DETAIL' }
  | { type: 'OPEN_AUTO_DRAFT' }
  | { type: 'CLOSE_AUTO_DRAFT' }
  | { type: 'SET_AUTO_DRAFT_PROJECT_TYPE'; payload: { projectType: ProjectType } }
  | { type: 'SET_AUTO_DRAFT_START_DATE'; payload: { startDate: string } }
  | { type: 'SET_AUTO_DRAFT_MEMBERS'; payload: { members: TeamMember[] } }
  | { type: 'GENERATE_WBS_FROM_TEMPLATE'; payload: { tasks: Task[] } }
  | { type: 'SET_LEFT_PANE_WIDTH'; payload: { width: number } }
  | { type: 'START_RESIZE' }
  | { type: 'END_RESIZE' }
  | { type: 'SET_SCROLL_SYNCING'; payload: { syncing: boolean } }
  | { type: 'TOGGLE_SCROLL_SYNC'; payload?: { enabled?: boolean } }
  | { type: 'SET_GANTT_RANGE'; payload: { startDate: string; endDate: string } }

export function createInitialWbsState(input: {
  project: Project | null
  tasks: Task[]
  autoDraftForm: AutoDraftForm
}): WbsState {
  return {
    project: input.project,
    tasks: input.tasks,
    selectedTaskId: null,
    isTaskDetailOpen: false,
    isAutoDraftOpen: false,
    leftPaneWidth: DEFAULT_LEFT_PANE_WIDTH,
    isResizing: false,
    syncScrollEnabled: true,
    isScrollSyncing: false,
    autoDraftForm: input.autoDraftForm,
    ganttStartDate: DEFAULT_GANTT_START_DATE,
    ganttEndDate: DEFAULT_GANTT_END_DATE,
    today: WBS_TODAY,
  }
}

export function wbsReducer(state: WbsState, action: WbsAction): WbsState {
  switch (action.type) {
    case 'INIT_PROJECT':
      return { ...state, project: action.payload }
    case 'INIT_TASKS':
      return { ...state, tasks: action.payload }
    case 'OPEN_TASK_DETAIL':
      return {
        ...state,
        selectedTaskId: action.payload.taskId,
        isTaskDetailOpen: true,
        isAutoDraftOpen: false,
      }
    case 'CLOSE_TASK_DETAIL':
      return { ...state, selectedTaskId: null, isTaskDetailOpen: false }
    case 'OPEN_AUTO_DRAFT':
      return {
        ...state,
        isAutoDraftOpen: true,
        isTaskDetailOpen: false,
      }
    case 'CLOSE_AUTO_DRAFT':
      return { ...state, isAutoDraftOpen: false }
    case 'SET_AUTO_DRAFT_PROJECT_TYPE':
      return {
        ...state,
        autoDraftForm: { ...state.autoDraftForm, projectType: action.payload.projectType },
      }
    case 'SET_AUTO_DRAFT_START_DATE':
      return {
        ...state,
        autoDraftForm: { ...state.autoDraftForm, startDate: action.payload.startDate },
      }
    case 'SET_AUTO_DRAFT_MEMBERS':
      return {
        ...state,
        autoDraftForm: { ...state.autoDraftForm, members: action.payload.members },
      }
    case 'GENERATE_WBS_FROM_TEMPLATE':
      return {
        ...state,
        tasks: action.payload.tasks,
        selectedTaskId: null,
        isTaskDetailOpen: false,
        isAutoDraftOpen: false,
      }
    case 'SET_LEFT_PANE_WIDTH':
      return { ...state, leftPaneWidth: action.payload.width }
    case 'START_RESIZE':
      return { ...state, isResizing: true }
    case 'END_RESIZE':
      return { ...state, isResizing: false }
    case 'SET_SCROLL_SYNCING':
      return { ...state, isScrollSyncing: action.payload.syncing }
    case 'TOGGLE_SCROLL_SYNC':
      return { ...state, syncScrollEnabled: action.payload?.enabled ?? !state.syncScrollEnabled }
    case 'SET_GANTT_RANGE':
      return {
        ...state,
        ganttStartDate: action.payload.startDate,
        ganttEndDate: action.payload.endDate,
      }
    default:
      return state
  }
}
