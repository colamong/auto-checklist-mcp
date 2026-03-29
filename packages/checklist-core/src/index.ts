export const templateName = 'Auto Checklist'

export type ChecklistStatus = 'open' | 'in_progress' | 'blocked' | 'done' | 'dismissed'

export type ChecklistPriority = 'low' | 'medium' | 'high' | 'critical'

export type ChecklistItemKind = 'needs_human' | 'follow_up'

export interface ChecklistItem {
  id: string
  captureId: string
  title: string
  details: string
  kind: ChecklistItemKind
  status: ChecklistStatus
  priority: ChecklistPriority
  source: string
  userNote: string | null
  createdAt: string
  updatedAt: string
}

export interface CaptureTraceMetadata {
  conversationId?: string
  agentSessionId?: string
}

export interface CaptureRecord extends CaptureTraceMetadata {
  id: string
  source: string
  workspacePath: string
  summary: string
  rawResponse: string
  capturedAt: string
  createdAt: string
}

export interface CapturedResponse extends CaptureRecord {
  items: ChecklistItem[]
}

export interface CaptureItemInput {
  title: string
  details: string
  kind: ChecklistItemKind
  priority: ChecklistPriority
}

export interface CaptureInput {
  source: string
  workspacePath: string
  summary: string
  rawResponse: string
  capturedAt?: string
  conversationId?: string
  agentSessionId?: string
  items: CaptureItemInput[]
}

export interface AttentionItem extends ChecklistItem {
  captureSummary: string
  workspacePath: string
  capturedAt: string
}

export interface BriefingEntry {
  title: string
  detail: string
  source: 'capture' | 'spec' | 'task' | 'derived'
}

export interface BriefingEvidence {
  label: string
  detail: string
}

export interface BriefingSnapshot {
  stage: 'Shaping' | 'Building' | 'Blocked' | 'Review' | 'QA' | 'Ready To Share'
  summary: string
  needsHuman: BriefingEntry[]
  nextActions: BriefingEntry[]
  blockers: BriefingEntry[]
  evidence: BriefingEvidence[]
  updatedAt: string
}

export interface DashboardSnapshot {
  summary: {
    open: number
    needsHuman: number
    captures: number
  }
  briefing: BriefingSnapshot | null
  attentionItems: AttentionItem[]
  recentCaptures: CaptureRecord[]
}

export interface ExportSnapshot {
  kind: 'auto-checklist.export'
  schemaVersion: 1
  exportedAt: string
  counts: {
    captures: number
    items: number
  }
  captures: CapturedResponse[]
}

export function isActiveStatus(status: ChecklistStatus) {
  return status !== 'done' && status !== 'dismissed'
}

export function hasCaptureTraceMetadata(metadata: CaptureTraceMetadata) {
  return metadata.conversationId !== undefined || metadata.agentSessionId !== undefined
}

export function summarizeAttentionItems(items: ChecklistItem[]) {
  return items.reduce(
    (accumulator, item) => {
      if (isActiveStatus(item.status)) {
        accumulator.open += 1
      }

      if (item.kind === 'needs_human' && isActiveStatus(item.status)) {
        accumulator.needsHuman += 1
      }

      return accumulator
    },
    { open: 0, needsHuman: 0 },
  )
}
