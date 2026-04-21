import { useMemo, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import type { SidebarKey } from './components/layout/Sidebar'
import { WbsPage } from './pages/WbsPage'

function PlaceholderPage(props: { title: string }) {
  return (
    <div className="rounded-xl border border-slateInk/60 bg-slateInk/30 p-5 shadow-soft">
      <div className="text-sm font-semibold text-slate-100">{props.title}</div>
      <div className="mt-2 text-sm text-slate-300">モック実装中です。</div>
    </div>
  )
}

function App() {
  const [activeKey, setActiveKey] = useState<SidebarKey>('wbs')

  const projectName = useMemo(() => 'プロジェクト名：販売入力開発機能開発', [])

  return (
    <AppLayout activeKey={activeKey} onNavigate={setActiveKey}>
      {activeKey === 'wbs' ? <WbsPage projectName={projectName} /> : null}
      {activeKey === 'dashboard' ? <PlaceholderPage title="ダッシュボード" /> : null}
      {activeKey === 'issues' ? <PlaceholderPage title="課題管理" /> : null}
      {activeKey === 'evidence' ? <PlaceholderPage title="証跡管理" /> : null}
      {activeKey === 'assignees' ? <PlaceholderPage title="担当状況" /> : null}
      {activeKey === 'remind' ? <PlaceholderPage title="リマインド" /> : null}
      {activeKey === 'projectSettings' ? <PlaceholderPage title="プロジェクト設定" /> : null}
    </AppLayout>
  )
}

export default App
