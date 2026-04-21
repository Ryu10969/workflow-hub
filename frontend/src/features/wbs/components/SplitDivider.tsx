type Props = {
  onStartResize: () => void
}

export function SplitDivider(props: Props) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panes"
      className="group relative z-20 w-2 shrink-0 cursor-col-resize bg-transparent"
      onMouseDown={props.onStartResize}
    >
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-slateInk/70 group-hover:bg-blue-400/70" />
    </div>
  )
}
