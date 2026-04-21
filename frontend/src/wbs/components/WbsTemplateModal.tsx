import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import type { TeamConfig, WbsProjectType, WbsTemplate } from '../types'
import { generateWbsFromTemplate } from '../utils/templateGenerator'

type Props = {
  open: boolean
  projectTypes: WbsProjectType[]
  selectedProjectType: WbsProjectType
  onChangeProjectType: (t: WbsProjectType) => void
  startISO: string
  onChangeStartISO: (v: string) => void
  templates: WbsTemplate[]
  onClose: () => void
  onGenerate: (generated: ReturnType<typeof generateWbsFromTemplate>) => void
}

const DEFAULT_TEAM: TeamConfig = {
  PM: '佐藤雅之',
  SE: '鈴木淳也',
  FE: '飯島富美子',
  BE: '後藤紀子',
}

export function WbsTemplateModal(props: Props) {
  const [team, setTeam] = useState<TeamConfig>(DEFAULT_TEAM)

  const matchingTemplate = useMemo(() => {
    return props.templates.find((t) => t.projectType === props.selectedProjectType) ?? null
  }, [props.selectedProjectType, props.templates])

  useEffect(() => {
    if (!props.open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [props.open])

  if (!props.open || !matchingTemplate) return null

  const phaseCount = matchingTemplate.phases.length
  const taskCount = matchingTemplate.phases.reduce((acc, p) => acc + p.tasks.length, 0)

  return createPortal(
    <div className="fixed inset-0 z-[120]">
      <button type="button" aria-label="Close template modal overlay" className="absolute inset-0 bg-black/60" onClick={props.onClose} />
      <div className="relative mx-auto mt-10 flex w-[min(960px,90vw)] max-w-[960px] flex-col overflow-hidden rounded-2xl border border-slateInk/60 bg-slateInk/10 shadow-soft">
        <div className="flex items-start justify-between gap-4 border-b border-slateInk/60 bg-[#1E293B] px-6 py-4">
          <div>
            <div className="text-lg font-semibold text-slate-100">Auto Draft from Template</div>
            <div className="mt-1 text-sm text-slate-300">テンプレートからWBSを自動生成します（MVP）</div>
          </div>
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-md bg-white/5 px-3 py-1.5 text-sm text-slate-200 ring-1 ring-white/10 hover:bg-white/10"
          >
            閉じる
          </button>
        </div>

        <div className="max-h-[85vh] overflow-y-auto px-6 py-5">
          <div className="space-y-5">
            <section className="rounded-xl bg-slateNavy/40 p-4">
              <div className="text-sm font-semibold text-slate-100">基本設定</div>

              <div className="mt-3 grid gap-4 md:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs text-slate-300">projectType（案件種別）</div>
                  <select
                    value={props.selectedProjectType}
                    onChange={(e) => props.onChangeProjectType(e.target.value as WbsProjectType)}
                    className="w-full rounded-md bg-[#0b1220] px-3 py-2 text-sm text-slate-100 ring-1 ring-white/10"
                  >
                    {props.projectTypes.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-1 text-xs text-slate-300">startDate</div>
                  <input
                    type="date"
                    value={props.startISO}
                    onChange={(e) => props.onChangeStartISO(e.target.value)}
                    className="w-full rounded-md bg-[#0b1220] px-3 py-2 text-sm text-slate-100 ring-1 ring-white/10"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-slateNavy/40 p-4">
              <div className="mb-2 text-sm font-semibold text-slate-100">チームメンバー設定</div>
              <div className="grid gap-3 md:grid-cols-2">
                {(Object.keys(team) as Array<keyof TeamConfig>).map((role) => (
                  <div key={role}>
                    <div className="mb-1 text-[11px] text-slate-300">{role}</div>
                    <input
                      value={team[role]}
                      onChange={(e) => setTeam((prev) => ({ ...prev, [role]: e.target.value }))}
                      className="w-full rounded-md bg-[#0b1220] px-3 py-2 text-sm text-slate-100 ring-1 ring-white/10"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-slateNavy/40 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-100">テンプレートプレビュー</div>
                <div className="text-xs text-slate-300">
                  {phaseCount} phases / {taskCount} tasks
                </div>
              </div>

              <div className="mt-3 space-y-4">
                {matchingTemplate.phases.map((ph) => (
                  <div key={ph.name}>
                    <div className="mb-2 text-xs font-semibold text-slate-200">{ph.name}</div>
                    <div className="space-y-2">
                      {ph.tasks.map((t) => (
                        <div key={t.id} className="flex items-start justify-between gap-3 rounded-md border border-slateInk/60 bg-[#0b1220] px-3 py-2">
                          <div className="min-w-0">
                            <div className="truncate text-sm text-slate-100">{t.name}</div>
                            <div className="mt-1 text-[11px] text-slate-400">
                              defaultDuration: {t.defaultDuration} / role: {t.role} / requiresEvidence: {t.requiresEvidence ? 'YES' : 'NO'}
                            </div>
                          </div>
                          <div className="shrink-0 text-[11px] text-slate-300">{t.id}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-slateInk/60 bg-slateInk/90 px-6 py-4 backdrop-blur">
          <button
            type="button"
            onClick={props.onClose}
            className="rounded-md bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 hover:bg-white/10"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={() => {
              const generated = generateWbsFromTemplate({
                template: matchingTemplate,
                projectType: props.selectedProjectType,
                startISO: props.startISO,
                team,
              })
              props.onGenerate(generated)
            }}
            className="rounded-md bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-400"
          >
            生成
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

