import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import type { SidebarKey } from './Sidebar'

export function AppLayout(props: { activeKey: SidebarKey; onNavigate: (key: SidebarKey) => void; children: ReactNode }) {
  return (
    <div className="flex h-full w-full">
      <Sidebar activeKey={props.activeKey} onNavigate={props.onNavigate} />

      <main className="min-w-0 flex-1 bg-[#0b1220]">
        <div className="h-full overflow-y-auto p-5">{props.children}</div>
      </main>
    </div>
  )
}

