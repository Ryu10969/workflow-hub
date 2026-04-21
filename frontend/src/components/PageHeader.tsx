import type { ReactNode } from 'react'

export function PageHeader(props: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between">
      <div>
        <h1 className="text-xl font-semibold text-slate-100">{props.title}</h1>
        {props.subtitle ? <div className="mt-1 text-sm text-slate-300">{props.subtitle}</div> : null}
      </div>
      {props.right ? <div className="mt-0.5">{props.right}</div> : null}
    </div>
  )
}

