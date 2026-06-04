# ADR-0001: Use useReducer for WBS Core State

## Status

Accepted

## Context

The WBS screen in Workflow Hub has multiple stateful UI concerns:

- selected task
- task detail modal
- auto draft modal
- split pane width
- gantt date range
- scroll synchronization
- template-based task generation

Earlier implementations became unstable because state updates were scattered across components.
This caused issues such as:

- stale selectedTaskId after task regeneration
- modal state conflicts between AutoDraftModal and TaskDetailModal
- layout instability when fixing unrelated UI
- unclear ownership of WBS state transitions

The WBS feature is not a simple task list.
It is part of the "Backlog × WBS 統合開発支援プラットフォーム" and must preserve:

- Backlog linkage
- Evidence visibility
- WBS completion control
- release safety
- development traceability

## Decision

Use `useReducer` as the primary state management mechanism for WBS core state.

The reducer owns state transitions for:

- selectedTaskId
- isTaskDetailOpen
- isAutoDraftOpen
- leftPaneWidth
- ganttStartDate
- ganttEndDate
- task regeneration

Components should dispatch actions instead of directly coordinating WBS core state with scattered `useState`.

Derived values should be handled by selectors or pure utility functions.

The reducer must remain pure.
It must not contain:

- DOM operations
- async logic
- side effects
- refs
- direct mutation

## Consequences

### Positive

- WBS state transitions become easier to trace.
- Modal state conflicts are easier to prevent.
- Task regeneration can safely reset stale UI state.
- Cursor-generated changes are easier to constrain with Rules.
- Future tests can validate reducer behavior directly.

### Negative

- Small UI changes require action/reducer updates.
- More boilerplate than local `useState`.
- Developers must understand reducer action flow.

## Rules

- Do not add scattered `useState` for WBS core state.
- Do not share state between AutoDraftModal and TaskDetailModal.
- Do not put derived business logic directly in JSX.
- Keep reducer pure.
- Use selectors and utils for derived state and calculations.

## Related Files

- `frontend/src/features/wbs/reducer.ts`
- `frontend/src/features/wbs/types.ts`
- `frontend/src/features/wbs/selectors.ts`
- `frontend/src/features/wbs/components/WbsPage.tsx`
- `.cursor/rules/wbs.mdc`