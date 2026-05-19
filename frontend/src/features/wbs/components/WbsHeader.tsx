import { PageHeader } from '../../../components/PageHeader'

type Props = {
  projectName: string
  onOpenAutoDraft: () => void
}

export function WbsHeader(props: Props) {
  return (
    <div className="sticky top-0 z-30 mb-3 rounded-xl border border-slateInk/60 bg-[#0f172a]/95 p-3 backdrop-blur">
      <PageHeader
        title="WBS"
        subtitle={props.projectName}
        right={
          <button
            type="button"
            onClick={props.onOpenAutoDraft}
            className="rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-400"
          >
            Auto Draft from Template
          </button>
        }
      />
    </div>
  )
}
