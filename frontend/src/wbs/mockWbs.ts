import type { EvidenceStatusCode, PriorityCode, WbsRowTask, WbsTemplate } from './types'

function normalizeRequiresEvidence(_evidenceStatus: EvidenceStatusCode): boolean {
  // MVPでは「証跡必要」を常に true とする（後でテンプレート要件と揃える）
  return true
}

const evidenceStatusCodeMap: Record<string, EvidenceStatusCode> = {
  NOT_SUBMITTED: 'NOT_SUBMITTED',
  SUBMITTED: 'SUBMITTED',
  APPROVED: 'APPROVED',
}

export function getMockWbsRows(): WbsRowTask[] {
  const base = [
    {
      id: 'PRJ1-20SE-001',
      taskName: '販売入力画面構築',
      priority: 'HIGH',
      owner: '佐藤雅之',
      assignee: '飯島富美子',
      startDate: '2026-04-01',
      endDate: '2026-04-08',
      deadline: '2026-04-08',
      evidenceStatus: 'APPROVED',
      ticketNo: 'PRQJ-101',
      progress: 1,
      notes: 'レビュー済',
    },
    {
      id: 'PRJ1-20SE-002',
      taskName: 'API設計（ユーザー管理）',
      priority: 'LOW',
      owner: '鈴木淳也',
      assignee: '大石田誠',
      startDate: '2026-04-09',
      endDate: '2026-04-15',
      deadline: '2026-04-15',
      evidenceStatus: 'SUBMITTED',
      ticketNo: 'PRQJ-102',
      progress: 0.75,
      notes: 'レビュー待',
    },
    {
      id: 'PRJ1-20SE-003',
      taskName: 'DB設計（決済・履歴）',
      priority: 'MEDIUM',
      owner: '後藤紀子',
      assignee: '石垣伸彦',
      startDate: '2026-04-16',
      endDate: '2026-04-18',
      deadline: '2026-04-18',
      evidenceStatus: 'SUBMITTED',
      ticketNo: 'PRQJ-103',
      progress: 0.5,
      notes: 'レビュー待',
    },
    {
      id: 'PRJ1-20SE-004',
      taskName: '販売入力画面 基盤実装（CSV連携）',
      priority: 'HIGH',
      owner: '山田太郎',
      assignee: '高石勇輝',
      startDate: '2026-04-18',
      endDate: '2026-04-22',
      deadline: '2026-04-22',
      evidenceStatus: 'NOT_SUBMITTED',
      ticketNo: 'PRQJ-104',
      progress: 0.25,
      notes: '実装中',
    },
    {
      id: 'PRJ1-20SE-005',
      taskName: 'フロント画面実装（ダッシュボード）',
      priority: 'LOW',
      owner: '岩野光浩',
      assignee: '大塚優美',
      startDate: '2026-04-01',
      endDate: '2026-04-07',
      deadline: '2026-04-01',
      evidenceStatus: 'NOT_SUBMITTED',
      ticketNo: 'PRQJ-105',
      progress: 0.1,
      notes: 'エラー対応',
    },
    {
      id: 'PRJ1-20SE-006',
      taskName: '画面遷移実装',
      priority: 'MEDIUM',
      owner: '川上純',
      assignee: '川勝利也',
      startDate: '2026-04-01',
      endDate: '2026-04-03',
      deadline: '2026-04-03',
      evidenceStatus: 'NOT_SUBMITTED',
      ticketNo: 'PRQJ-106',
      progress: 0,
      notes: '未着手',
    },
    {
      id: 'PRJ1-20SE-007',
      taskName: '受領リリース準備',
      priority: 'LOW',
      owner: '阿部明',
      assignee: '久畑晴日',
      startDate: '2026-05-01',
      endDate: '2026-05-04',
      deadline: '2026-05-04',
      evidenceStatus: 'SUBMITTED',
      ticketNo: 'PRQJ-107',
      progress: 0.9,
      notes: 'レビュー待',
    },
    {
      id: 'PRJ1-20SE-008',
      taskName: '販売登録画面実装',
      priority: 'MEDIUM',
      owner: '長瀬芳子',
      assignee: '泉啓太',
      startDate: '2026-05-05',
      endDate: '2026-05-11',
      deadline: '2026-05-11',
      evidenceStatus: 'APPROVED',
      ticketNo: 'PRQJ-108',
      progress: 0.95,
      notes: '承認待',
    },
  ] as const

  // 縦スクロール同期を検証できるよう追加データを作る（計30件）
  const extra = Array.from({ length: 22 }).map((_, i) => {
    const idx = i + 9
    const startDay = 1 + (i % 20)
    const endDay = startDay + (i % 5) + 1
    const month = i < 12 ? '04' : '05'
    const s = `${month}-${String(Math.min(startDay, 28)).padStart(2, '0')}`
    const e = `${month}-${String(Math.min(endDay, 28)).padStart(2, '0')}`
    const priorities: PriorityCode[] = ['HIGH', 'MEDIUM', 'LOW']
    const evidences: EvidenceStatusCode[] = ['APPROVED', 'SUBMITTED', 'NOT_SUBMITTED']
    const progress = (i % 10) / 10
    return {
      id: `PRJ1-20SE-${String(idx).padStart(3, '0')}`,
      taskName: `追加タスク-${idx}（業務検証）`,
      priority: priorities[i % priorities.length],
      owner: ['佐藤雅之', '鈴木淳也', '後藤紀子'][i % 3],
      assignee: ['飯島富美子', '大石田誠', '石垣伸彦', '高石勇輝', '大塚優美'][i % 5],
      startDate: `2026-${s}`,
      endDate: `2026-${e}`,
      deadline: `2026-${e}`,
      evidenceStatus: evidences[i % evidences.length],
      ticketNo: `PRQJ-${String(100 + idx).padStart(3, '0')}`,
      progress,
      notes: i % 4 === 0 ? 'レビュー待' : i % 4 === 1 ? '実装中' : i % 4 === 2 ? '未着手' : '調整中',
    }
  })

  // dependsOn は MVP では「前タスク依存」に寄せる
  const sorted = [...base, ...extra].sort((a, b) => a.startDate.localeCompare(b.startDate))
  return sorted.map((t, idx) => {
    const evidenceStatus = evidenceStatusCodeMap[t.evidenceStatus] ?? 'NOT_SUBMITTED'
    const requiresEvidence = normalizeRequiresEvidence(evidenceStatus)
    const dependsOnIds = idx === 0 ? [] : [sorted[idx - 1].id]

    return {
      id: t.id,
      taskName: t.taskName,
      priority: t.priority as PriorityCode,
      owner: t.owner,
      assignee: t.assignee,
      startDate: t.startDate,
      endDate: t.endDate,
      deadline: t.deadline,
      progress: t.progress,
      notes: t.notes,
      evidenceStatus,
      evidenceUrls:
        evidenceStatus === 'APPROVED'
          ? [`https://drive.example.com/${t.id}/evidence-1`]
          : evidenceStatus === 'SUBMITTED'
            ? [`https://confluence.example.com/${t.id}/draft-evidence`]
            : [],
      ticketNo: t.ticketNo,
      dependsOnIds,
      requiresEvidence,
      adminApprovedCompletion: false,
    }
  })
}

export const WBS_TEMPLATES: WbsTemplate[] = [
  {
    projectType: 'WEB_APP',
    phases: [
      {
        name: '要件定義',
        tasks: [
          {
            id: 'REQ-001',
            name: '要求整理',
            defaultDuration: 3,
            role: 'PM',
            dependsOn: [],
            requiresEvidence: true,
          },
          {
            id: 'REQ-002',
            name: '基本設計方針',
            defaultDuration: 2,
            role: 'SE',
            dependsOn: ['REQ-001'],
            requiresEvidence: true,
          },
        ],
      },
      {
        name: '設計',
        tasks: [
          {
            id: 'DES-001',
            name: '画面設計',
            defaultDuration: 3,
            role: 'FE',
            dependsOn: ['REQ-002'],
            requiresEvidence: true,
          },
          {
            id: 'DES-002',
            name: 'API設計',
            defaultDuration: 3,
            role: 'BE',
            dependsOn: ['REQ-002'],
            requiresEvidence: true,
          },
        ],
      },
      {
        name: '実装',
        tasks: [
          {
            id: 'IMP-001',
            name: 'フロント実装',
            defaultDuration: 4,
            role: 'FE',
            dependsOn: ['DES-001'],
            requiresEvidence: true,
          },
          {
            id: 'IMP-002',
            name: 'バックエンド実装',
            defaultDuration: 4,
            role: 'BE',
            dependsOn: ['DES-002'],
            requiresEvidence: true,
          },
        ],
      },
      {
        name: 'テスト',
        tasks: [
          {
            id: 'TST-001',
            name: '結合テスト',
            defaultDuration: 3,
            role: 'SE',
            dependsOn: ['IMP-001', 'IMP-002'],
            requiresEvidence: true,
          },
        ],
      },
    ],
  },
]

