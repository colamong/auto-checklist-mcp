export const templateName = 'Auto Checklist'

export type ChecklistStatus = 'open' | 'in_progress' | 'blocked' | 'done' | 'dismissed'

export type ChecklistPriority = 'low' | 'medium' | 'high' | 'critical'

export interface ChecklistItem {
  id: string
  title: string
  details: string
  responseId: string
  status: ChecklistStatus
  priority: ChecklistPriority
  source: string
  createdAt: string
  updatedAt: string
  needsHumanAction: boolean
}

export interface CapturedResponse {
  id: string
  source: string
  summary: string
  rawResponse: string
  createdAt: string
  items: ChecklistItem[]
}

export function createChecklistItem(
  input: Omit<ChecklistItem, 'id' | 'createdAt' | 'updatedAt'>,
): ChecklistItem {
  const now = new Date().toISOString()

  return {
    id: `item_${crypto.randomUUID().slice(0, 8)}`,
    createdAt: now,
    updatedAt: now,
    ...input,
  }
}

export function summarizeChecklist(items: ChecklistItem[]) {
  return items.reduce(
    (accumulator, item) => {
      if (item.status !== 'done' && item.status !== 'dismissed') {
        accumulator.open += 1
      }

      if (item.needsHumanAction) {
        accumulator.needsHuman += 1
      }

      return accumulator
    },
    { open: 0, needsHuman: 0 },
  )
}

export const sampleCapturedResponse: CapturedResponse = {
  id: 'response_seed_001',
  source: 'codex',
  summary: '배포 전 직접 확인이 필요한 작업 3건과 후속 고도화 후보 1건이 남아 있다.',
  rawResponse: `1. 환경 변수 문서화가 끝나지 않아 실제 사용자 설정 단계에서 막힐 수 있습니다.
2. MCP 도구 호출 실패 시 재시도 정책을 더 명확히 나눌 필요가 있습니다.
3. 체크리스트 UI는 우선 로컬 읽기 전용으로 두고, 수정 기능은 다음 단계에서 추가하는 편이 안전합니다.`,
  createdAt: '2026-03-22T00:00:00.000Z',
  items: [
    {
      id: 'item_seed_001',
      title: '로컬 저장 경로와 백업 규칙 문서화',
      details: '사용자가 응답 원문과 체크리스트 파일 위치를 직접 찾을 수 있어야 한다.',
      responseId: 'response_seed_001',
      status: 'open',
      priority: 'high',
      source: 'codex',
      createdAt: '2026-03-22T00:00:00.000Z',
      updatedAt: '2026-03-22T00:00:00.000Z',
      needsHumanAction: true,
    },
    {
      id: 'item_seed_002',
      title: 'MCP capture payload 최소 스키마 확정',
      details: 'summary, rawResponse, follow-up items, source metadata를 기준선으로 고정한다.',
      responseId: 'response_seed_001',
      status: 'in_progress',
      priority: 'critical',
      source: 'codex',
      createdAt: '2026-03-22T00:00:00.000Z',
      updatedAt: '2026-03-22T00:00:00.000Z',
      needsHumanAction: false,
    },
    {
      id: 'item_seed_003',
      title: '사용자 검토용 스티키 노트 UI 방향 메모',
      details: '기획 파일에 아이디어를 축적하고 실제 구현은 데이터 흐름이 굳은 뒤 시작한다.',
      responseId: 'response_seed_001',
      status: 'open',
      priority: 'medium',
      source: 'claude-code',
      createdAt: '2026-03-22T00:00:00.000Z',
      updatedAt: '2026-03-22T00:00:00.000Z',
      needsHumanAction: true,
    },
  ],
}
