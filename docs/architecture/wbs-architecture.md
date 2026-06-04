# WBS Architecture

## Purpose

This document describes the current frontend architecture of the WBS feature.

The WBS feature is part of:

"Workflow Hub - Backlog × WBS 統合開発支援プラットフォーム"

It is responsible for:

- WBS task visualization
- Backlog linkage visibility
- Evidence status visibility
- Gantt schedule visualization
- Auto Draft task generation
- Task detail confirmation
- split pane and scroll synchronization

## Active Implementation

The active implementation is:

```text
frontend/src/features/wbs/**
```

Legacy/reference-only implementation:

```text
frontend/src/wbs/**
```

Do not add new WBS logic to the legacy path.

## Component Overview

```mermaid
graph TD
  Page[pages/WbsPage.tsx] --> FeaturePage[features/wbs/components/WbsPage.tsx]

  FeaturePage --> Header[WbsHeader]
  FeaturePage --> Table[WbsTablePane]
  FeaturePage --> Divider[SplitDivider]
  FeaturePage --> Gantt[WbsGanttPane]
  FeaturePage --> TaskModal[TaskDetailModal]
  FeaturePage --> DraftModal[AutoDraftModal]

  FeaturePage --> Reducer[wbsReducer]
  FeaturePage --> Selectors[selectors.ts]
  FeaturePage --> Constants[constants.ts]
  FeaturePage --> MockData[mockData.ts]

  Table -->|OPEN_TASK_DETAIL| Reducer
  Header -->|OPEN_AUTO_DRAFT| Reducer
  DraftModal -->|GENERATE_WBS_FROM_TEMPLATE| Reducer
  TaskModal -->|CLOSE_TASK_DETAIL| Reducer
```

## State Ownership

```mermaid
graph TD
  Reducer[wbsReducer] --> SelectedTask[selectedTaskId]
  Reducer --> TaskDetail[isTaskDetailOpen]
  Reducer --> AutoDraft[isAutoDraftOpen]
  Reducer --> LeftPane[leftPaneWidth]
  Reducer --> GanttRange[ganttStartDate / ganttEndDate]
  Reducer --> Tasks[tasks]

  Selectors[selectors.ts] --> DerivedTask[selectedTask]
  Selectors --> DerivedStatus[task status labels]
  Selectors --> Completion[completion checklist]
```

## Scroll and Layout Ownership

```mermaid
graph LR
  LeftBody[WbsTablePane bodyRef] --> LeftHeader[WbsTablePane headerRef]
  RightBody[WbsGanttPane bodyRef] --> RightHeader[WbsGanttPane headerRef]

  RightBody -->|vertical scrollTop sync| LeftBody
  LeftBody -->|vertical scrollTop sync| RightBody

  SplitDivider -->|updates leftPaneWidth| Reducer[wbsReducer]
```

## Important Constraints

- `WbsPage` owns refs and dispatch wiring.
- `wbsReducer` owns WBS core state transitions.
- `selectors.ts` owns derived state.
- `components/**` should render UI only.
- Modal state must remain isolated.
- Gantt rendering must preserve:
  - month header
  - date row
  - weekday row
  - today line
  - task bars
  - row alignment

## Known Design Notes

- Scroll synchronization is ref-based, not reducer-based.
- Reducer must not contain DOM operations or refs.
- `frontend/src/wbs/**` is legacy/reference only.
- The next cleanup target is reducer dead state related to scroll synchronization.