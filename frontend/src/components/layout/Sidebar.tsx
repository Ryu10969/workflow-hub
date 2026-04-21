import type { ReactNode } from 'react'

export type SidebarKey =
  | 'dashboard'
  | 'issues'
  | 'wbs'
  | 'evidence'
  | 'assignees'
  | 'remind'
  | 'projectSettings'

type SidebarItem = {
  key: SidebarKey
  label: string
  icon?: ReactNode
}

const ITEMS: SidebarItem[] = [
  { key: 'dashboard', label: 'ダッシュボード' },
  { key: 'issues', label: '課題管理' },
  { key: 'wbs', label: 'WBS' },
  { key: 'evidence', label: '証跡管理' },
  { key: 'assignees', label: '担当状況' },
  { key: 'remind', label: 'リマインド' },
  { key: 'projectSettings', label: 'プロジェクト設定' },
]

export function Sidebar(props: { activeKey: SidebarKey; onNavigate: (key: SidebarKey) => void }) {
  return (
    <aside className="h-full w-64 shrink-0 border-r border-slateInk/60 bg-slateNavy">
      <div className="px-4 py-4">
        <div className="text-sm font-semibold text-slate-200">Backlog WBS</div>
        <div className="mt-1 text-xs text-slate-400">統合業務ワイヤーフレーム</div>
      </div>

      <nav className="px-2 pb-4">
        {ITEMS.map((it) => {
          const active = it.key === props.activeKey
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => props.onNavigate(it.key)}
              className={[
                'mb-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm',
                'transition-colors',
                active
                  ? 'bg-blue-400/15 text-blue-100 ring-1 ring-blue-400/30'
                  : 'text-slate-200/80 hover:bg-slate-800/60 hover:text-slate-100',
              ].join(' ')}
            >
              <span>{it.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="px-4 pb-4">
        <div className="rounded-md bg-slateInk/40 p-3">
          <div className="text-xs text-slate-200/80">運用の核</div>
          <div className="mt-1 text-xs text-slate-300">
            Ticket DONE & Evidence 登録
          </div>
        </div>
      </div>
    </aside>
  )
}

