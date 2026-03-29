import {
  type BriefingEntry,
  type BriefingSnapshot,
  type CaptureRecord,
  type CapturedResponse,
  type ChecklistStatus,
  hasCaptureTraceMetadata,
} from '@auto-checklist/core'
import { getCapture, getDashboardSnapshot } from '@auto-checklist/core/server'
import { cookies, headers } from 'next/headers'
import Link from 'next/link'
import { updateItemAction } from './actions'
import { type AppLocale, getDictionary, getPreferredLocale, toDateLocale } from './i18n'
import { UiPreferences } from './ui-preferences'

const attentionStatusOptions: Array<{
  value: 'active' | 'open' | 'in_progress' | 'blocked'
  label: string
}> = [
  { value: 'active', label: 'Any active' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'blocked', label: 'Blocked' },
]

type AttentionStatusFilter = 'active' | 'open' | 'in_progress' | 'blocked'
type AttentionSort = 'priority' | 'updated_at'
type CaptureSort = 'captured_at_desc' | 'captured_at_asc'
type ThemeMode = 'system' | 'light' | 'dark'
type AccentMode = 'amber' | 'blue' | 'mint'
type FontScale = 'sm' | 'md' | 'lg'

const triageStatusOptions: ChecklistStatus[] = [
  'open',
  'in_progress',
  'blocked',
  'done',
  'dismissed',
]

const attentionSortOptions: Array<{ value: AttentionSort; label: string }> = [
  { value: 'priority', label: 'Urgency first' },
  { value: 'updated_at', label: 'Recently updated' },
]

const captureSortOptions: Array<{ value: CaptureSort; label: string }> = [
  { value: 'captured_at_desc', label: 'Newest first' },
  { value: 'captured_at_asc', label: 'Oldest first' },
]

const sampleAttentionItems = [
  {
    id: 'sample-1',
    title: 'Review the local MCP server env defaults',
    captureSummary: 'Verify AUTO_CHECKLIST_HOME and workspace routing before daily use.',
    priority: 'high',
    status: 'open',
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
  },
  {
    id: 'sample-2',
    title: 'Confirm handoff queue wording for human reviewers',
    captureSummary: 'Tighten labels so the operator understands what needs action first.',
    priority: 'medium',
    status: 'open',
    source: 'claude-code',
    workspacePath: '/Users/minseok/git/auto-checklist',
  },
  {
    id: 'sample-3',
    title: 'Decide whether follow_up items should be archived automatically',
    captureSummary: 'Current behavior keeps them visible in capture history only.',
    priority: 'medium',
    status: 'in_progress',
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
  },
] as const

const quickActionValues: ChecklistStatus[] = ['done', 'in_progress', 'blocked', 'dismissed']

function formatDate(value: string, locale: AppLocale) {
  return new Intl.DateTimeFormat(toDateLocale(locale), {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function workspaceLabel(workspacePath: string) {
  const segments = workspacePath.split('/').filter(Boolean)
  return segments.at(-1) ?? workspacePath
}

function compactTraceValue(value: string) {
  return value.length > 36 ? `${value.slice(0, 18)}...${value.slice(-8)}` : value
}

function captureTraceSummary(capture: Pick<CaptureRecord, 'conversationId' | 'agentSessionId'>) {
  const labels = []

  if (capture.conversationId) {
    labels.push(`conversation ${compactTraceValue(capture.conversationId)}`)
  }

  if (capture.agentSessionId) {
    labels.push(`session ${compactTraceValue(capture.agentSessionId)}`)
  }

  return labels.join(' · ')
}

function normalize(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0]?.trim() || undefined
  }

  return value?.trim() || undefined
}

function normalizeAttentionStatus(value: string | string[] | undefined): AttentionStatusFilter {
  const normalized = normalize(value)

  if (
    normalized === 'active' ||
    normalized === 'open' ||
    normalized === 'in_progress' ||
    normalized === 'blocked'
  ) {
    return normalized
  }

  return 'active'
}

function normalizeAttentionSort(value: string | string[] | undefined): AttentionSort {
  return normalize(value) === 'updated_at' ? 'updated_at' : 'priority'
}

function normalizeCaptureSort(value: string | string[] | undefined): CaptureSort {
  return normalize(value) === 'captured_at_asc' ? 'captured_at_asc' : 'captured_at_desc'
}

function buildHref(params: {
  captureId?: string
  workspacePath?: string
  source?: string
  status?: string
  query?: string
  attentionSort?: string
  captureSort?: string
}) {
  const searchParams = new URLSearchParams()

  if (params.captureId) {
    searchParams.set('captureId', params.captureId)
  }

  if (params.workspacePath) {
    searchParams.set('workspacePath', params.workspacePath)
  }

  if (params.source) {
    searchParams.set('source', params.source)
  }

  if (params.status) {
    searchParams.set('status', params.status)
  }

  if (params.query) {
    searchParams.set('query', params.query)
  }

  if (params.attentionSort) {
    searchParams.set('attentionSort', params.attentionSort)
  }

  if (params.captureSort) {
    searchParams.set('captureSort', params.captureSort)
  }

  const search = searchParams.toString()
  return search ? `/?${search}` : '/'
}

function captureMatchesFilters(
  capture: CapturedResponse,
  filters: {
    workspacePath?: string
    source?: string
    status: AttentionStatusFilter
    query?: string
  },
) {
  if (filters.workspacePath && capture.workspacePath !== filters.workspacePath) {
    return false
  }

  if (filters.source && capture.source !== filters.source) {
    return false
  }

  if (filters.query) {
    const normalizedQuery = filters.query.toLocaleLowerCase()
    const matchesQuery =
      capture.summary.toLocaleLowerCase().includes(normalizedQuery) ||
      capture.conversationId?.toLocaleLowerCase().includes(normalizedQuery) ||
      capture.agentSessionId?.toLocaleLowerCase().includes(normalizedQuery) ||
      capture.items.some((item) => item.title.toLocaleLowerCase().includes(normalizedQuery))

    if (!matchesQuery) {
      return false
    }
  }

  if (filters.status === 'active') {
    return capture.items.some(
      (item) =>
        item.kind === 'needs_human' &&
        (item.status === 'open' || item.status === 'in_progress' || item.status === 'blocked'),
    )
  }

  return capture.items.some((item) => item.kind === 'needs_human' && item.status === filters.status)
}

function FilterChip({
  label,
  value,
  active,
}: {
  label: string
  value: string
  active: boolean
}) {
  return (
    <span className={`filter-chip${active ? ' is-active' : ''}`}>
      <strong>{label}</strong>
      <span>{value}</span>
    </span>
  )
}

function getBriefingCopy(locale: AppLocale) {
  if (locale === 'ko') {
    return {
      eyebrow: '프로젝트 브리핑',
      title: '지금 프로젝트 상태를 한 보드로 본다',
      updated: '업데이트',
      stageLabel: '현재 단계',
      needsHuman: '결정할 일',
      nextActions: '다음 단계',
      blockers: '현재 막힌 일',
      evidence: '근거 메모',
      decisionNow: '지금 결정할 일',
      nextMove: '다음에 할 일',
      blockedBy: '지금 막힌 이유',
      noDecisionNow: '지금 바로 필요한 사람 결정은 보이지 않습니다.',
      noNextMove: '지금은 다음 단계가 비어 있습니다.',
      noBlockedBy: '지금은 분명하게 막힌 일이 보이지 않습니다.',
      noNeedsHuman: '지금 보이는 사람 결정 항목이 없습니다.',
      noNextActions: '지금 보이는 다음 단계가 없습니다.',
      noBlockers: '강한 근거가 있는 막힘은 아직 없습니다.',
      heroTitle: '지금 어디까지 왔고, 무엇이 막혔고, 무엇을 결정해야 하는지 바로 보여줍니다.',
      heroLead:
        '한 번의 리뷰나 미팅 전에 현재 단계, 막힌 이유, 사람 결정, 다음 단계를 빠르게 정리합니다.',
    }
  }

  return {
    eyebrow: 'Project briefing',
    title: 'One board for the current project state',
    updated: 'Updated',
    stageLabel: 'Current stage',
    needsHuman: 'Decisions to make',
    nextActions: 'Next steps',
    blockers: 'Current blockers',
    evidence: 'Source notes',
    decisionNow: 'Decision to make',
    nextMove: 'What happens next',
    blockedBy: 'What is blocked',
    noDecisionNow: 'No clear human decision is visible right now.',
    noNextMove: 'No near-term next step is visible right now.',
    noBlockedBy: 'No hard blocker is visible right now.',
    noNeedsHuman: 'No clear human decisions are visible right now.',
    noNextActions: 'No near-term next steps are visible right now.',
    noBlockers: 'No explicit blocker has strong enough evidence right now.',
    heroTitle: 'See what stage the project is in, what is blocked, and what needs a decision.',
    heroLead:
      'Use one board before a review or demo to explain the current stage, blocker, decision, and next step without opening raw docs first.',
  }
}

function getBriefingStageLabel(locale: AppLocale, stage: BriefingSnapshot['stage']) {
  if (locale !== 'ko') {
    return stage
  }

  switch (stage) {
    case 'Shaping':
      return '정리 중'
    case 'Building':
      return '구현 중'
    case 'Blocked':
      return '막힘'
    case 'Review':
      return '리뷰 중'
    case 'QA':
      return '검증 중'
    case 'Ready To Share':
      return '공유 준비'
    default:
      return stage
  }
}

function getBriefingStageLead(locale: AppLocale, stage: BriefingSnapshot['stage']) {
  if (locale !== 'ko') {
    return null
  }

  switch (stage) {
    case 'Shaping':
      return '현재 프로젝트는 방향을 정리하는 중입니다.'
    case 'Building':
      return '현재 프로젝트는 구현 중입니다.'
    case 'Blocked':
      return '현재 프로젝트는 지금 막혀 있습니다.'
    case 'Review':
      return '현재 프로젝트는 리뷰 중입니다.'
    case 'QA':
      return '현재 프로젝트는 검증 중입니다.'
    case 'Ready To Share':
      return '현재 프로젝트는 공유할 준비가 됐습니다.'
    default:
      return null
  }
}

function getBriefingSourceLabel(locale: AppLocale, source: BriefingEntry['source']) {
  if (locale === 'ko') {
    switch (source) {
      case 'capture':
        return '에이전트 메모'
      case 'task':
        return '작업 문서'
      case 'spec':
        return '기획 문서'
      case 'derived':
        return '보드 요약'
      default:
        return source
    }
  }

  switch (source) {
    case 'capture':
      return 'agent note'
    case 'task':
      return 'task doc'
    case 'spec':
      return 'plan doc'
    case 'derived':
      return 'board'
    default:
      return source
  }
}

function getEvidenceLabel(locale: AppLocale, label: string) {
  if (locale !== 'ko') {
    switch (label) {
      case 'Current MVP spec':
        return 'Current plan'
      case 'Active task':
        return 'Current task'
      case 'Latest capture':
        return 'Latest agent note'
      case 'Active human items':
        return 'Open decisions'
      default:
        return label
    }
  }

  switch (label) {
    case 'Current MVP spec':
      return '현재 기획 문서'
    case 'Active task':
      return '현재 작업 문서'
    case 'Latest capture':
      return '최근 에이전트 메모'
    case 'Active human items':
      return '열린 결정 항목'
    default:
      return label
  }
}

function getEvidenceDetail(locale: AppLocale, entry: { label: string; detail: string }) {
  if (locale === 'ko' && entry.label === 'Active human items') {
    const count = entry.detail.match(/\d+/)?.[0]

    if (count) {
      return `현재 보드에서 ${count}개의 결정 항목이 열려 있습니다.`
    }
  }

  return entry.detail
}

function getBriefingEntryDetail(locale: AppLocale, entry: BriefingEntry) {
  if (locale === 'ko' && entry.source === 'task' && entry.detail.startsWith('From active task:')) {
    return entry.detail.replace('From active task:', '현재 작업 문서:')
  }

  return entry.detail
}

function getBriefingSummaryText(locale: AppLocale, briefing: BriefingSnapshot) {
  const blocker = briefing.blockers[0]
  const decision = briefing.needsHuman[0]
  const next = briefing.nextActions[0]

  if (locale === 'ko') {
    const parts = [
      getBriefingStageLead(locale, briefing.stage) ?? '현재 프로젝트 상태를 확인합니다.',
    ]

    if (blocker) {
      parts.push(`가장 먼저 막힌 이유는 ${blocker.title}입니다.`)
    } else {
      parts.push('지금은 분명하게 막힌 일이 보이지 않습니다.')
    }

    if (decision) {
      parts.push(`지금 사람이 결정해야 할 일은 ${decision.title}입니다.`)
    }

    if (next) {
      parts.push(`다음 단계는 ${next.title}입니다.`)
    }

    return parts.join(' ')
  }

  return briefing.summary
}

function BriefingSpotlight({
  emptyLabel,
  entry,
  label,
  locale,
  tone,
}: {
  emptyLabel: string
  entry: BriefingEntry | undefined
  label: string
  locale: AppLocale
  tone?: 'alert' | 'warm' | 'calm'
}) {
  return (
    <article
      className={`briefing-focus-card${tone ? ` is-${tone}` : ''}${entry ? '' : ' is-empty'}`}
    >
      <span>{label}</span>
      {entry ? (
        <>
          <strong>{entry.title}</strong>
          <p>{getBriefingEntryDetail(locale, entry)}</p>
          <span className={`briefing-source source-${entry.source}`}>
            {getBriefingSourceLabel(locale, entry.source)}
          </span>
        </>
      ) : (
        <p>{emptyLabel}</p>
      )}
    </article>
  )
}

function BriefingList({
  emptyLabel,
  entries,
  locale,
}: {
  emptyLabel: string
  entries: BriefingEntry[]
  locale: AppLocale
}) {
  if (entries.length === 0) {
    return <p className="briefing-empty">{emptyLabel}</p>
  }

  return (
    <div className="briefing-list">
      {entries.map((entry) => (
        <article className="briefing-item" key={`${entry.source}-${entry.title}`}>
          <div className="briefing-item-top">
            <strong>{entry.title}</strong>
            <span className={`briefing-source source-${entry.source}`}>
              {getBriefingSourceLabel(locale, entry.source)}
            </span>
          </div>
          <p>{getBriefingEntryDetail(locale, entry)}</p>
        </article>
      ))}
    </div>
  )
}

function briefingStageClass(stage: BriefingSnapshot['stage']) {
  switch (stage) {
    case 'Blocked':
      return 'is-blocked'
    case 'Ready To Share':
      return 'is-ready'
    case 'QA':
    case 'Review':
      return 'is-review'
    default:
      return 'is-building'
  }
}

function BriefingBoard({
  briefing,
  locale,
}: {
  briefing: BriefingSnapshot
  locale: AppLocale
}) {
  const copy = getBriefingCopy(locale)
  const primaryDecision = briefing.needsHuman[0]
  const primaryAction = briefing.nextActions[0]
  const primaryBlocker = briefing.blockers[0]
  const stageLabel = getBriefingStageLabel(locale, briefing.stage)
  const summaryText = getBriefingSummaryText(locale, briefing)

  return (
    <section className="panel briefing-board">
      <header className="panel-header briefing-header">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
        </div>
        <div className="meta-cluster">
          <span className={`briefing-stage ${briefingStageClass(briefing.stage)}`}>
            {stageLabel}
          </span>
          <span>
            {copy.updated}: {formatDate(briefing.updatedAt, locale)}
          </span>
        </div>
      </header>

      <div className="briefing-hero">
        <div className="briefing-summary-card briefing-summary-primary">
          <p>{summaryText}</p>
        </div>

        <div className="briefing-stats">
          <article className="briefing-stat-card">
            <span>{copy.stageLabel}</span>
            <strong>{stageLabel}</strong>
          </article>
          <article className="briefing-stat-card">
            <span>{copy.needsHuman}</span>
            <strong>{briefing.needsHuman.length}</strong>
          </article>
          <article className="briefing-stat-card">
            <span>{copy.nextActions}</span>
            <strong>{briefing.nextActions.length}</strong>
          </article>
          <article className="briefing-stat-card">
            <span>{copy.blockers}</span>
            <strong>{briefing.blockers.length}</strong>
          </article>
        </div>
      </div>

      <div className="briefing-focus-grid">
        <BriefingSpotlight
          emptyLabel={copy.noBlockedBy}
          entry={primaryBlocker}
          label={copy.blockedBy}
          locale={locale}
          tone={primaryBlocker ? 'alert' : undefined}
        />
        <BriefingSpotlight
          emptyLabel={copy.noDecisionNow}
          entry={primaryDecision}
          label={copy.decisionNow}
          locale={locale}
          tone={primaryDecision ? 'warm' : undefined}
        />
        <BriefingSpotlight
          emptyLabel={copy.noNextMove}
          entry={primaryAction}
          label={copy.nextMove}
          locale={locale}
          tone={primaryAction ? 'calm' : undefined}
        />
      </div>

      <div className="briefing-grid">
        <article className="briefing-column is-priority">
          <div className="briefing-column-header">
            <span>{copy.needsHuman}</span>
            <strong>{briefing.needsHuman.length}</strong>
          </div>
          <BriefingList
            emptyLabel={copy.noNeedsHuman}
            entries={briefing.needsHuman}
            locale={locale}
          />
        </article>

        <article className="briefing-column">
          <div className="briefing-column-header">
            <span>{copy.nextActions}</span>
            <strong>{briefing.nextActions.length}</strong>
          </div>
          <BriefingList
            emptyLabel={copy.noNextActions}
            entries={briefing.nextActions}
            locale={locale}
          />
        </article>

        <article className={`briefing-column${briefing.blockers.length > 0 ? ' is-alert' : ''}`}>
          <div className="briefing-column-header">
            <span>{copy.blockers}</span>
            <strong>{briefing.blockers.length}</strong>
          </div>
          <BriefingList emptyLabel={copy.noBlockers} entries={briefing.blockers} locale={locale} />
        </article>
      </div>

      <div className="briefing-evidence">
        <p className="eyebrow">{copy.evidence}</p>
        <div className="evidence-list">
          {briefing.evidence.map((entry) => (
            <article className="evidence-card" key={`${entry.label}-${entry.detail}`}>
              <strong>{getEvidenceLabel(locale, entry.label)}</strong>
              <p>{getEvidenceDetail(locale, entry)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function OrderForm({
  captureId,
  filters,
  label,
  name,
  options,
  value,
}: {
  captureId?: string | null
  filters: {
    workspacePath?: string
    source?: string
    status?: string
    query?: string
    attentionSort?: string
    captureSort?: string
  }
  label: string
  name: 'attentionSort' | 'captureSort'
  options: Array<{ value: string; label: string }>
  value: string
}) {
  return (
    <form action="/" className="inline-order-form" method="get">
      <input name="captureId" type="hidden" value={captureId ?? ''} />
      <input name="query" type="hidden" value={filters.query ?? ''} />
      <input name="workspacePath" type="hidden" value={filters.workspacePath ?? ''} />
      <input name="source" type="hidden" value={filters.source ?? ''} />
      <input name="status" type="hidden" value={filters.status ?? ''} />
      <input
        name={name === 'attentionSort' ? 'captureSort' : 'attentionSort'}
        type="hidden"
        value={
          name === 'attentionSort' ? (filters.captureSort ?? '') : (filters.attentionSort ?? '')
        }
      />
      <label className="inline-order-field">
        <span>{label}</span>
        <select defaultValue={value} name={name}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <button className="order-apply-button" type="submit">
        Go
      </button>
    </form>
  )
}

function CaptureLink({
  capture,
  active,
  filters,
  locale,
}: {
  capture: CaptureRecord
  active: boolean
  filters: {
    workspacePath?: string
    source?: string
    status?: string
    query?: string
    attentionSort?: string
    captureSort?: string
  }
  locale: AppLocale
}) {
  const traceSummary = captureTraceSummary(capture)

  return (
    <Link
      className={`capture-link${active ? ' is-active' : ''}`}
      href={buildHref({
        captureId: capture.id,
        workspacePath: filters.workspacePath,
        source: filters.source,
        status: filters.status,
        query: filters.query,
        attentionSort: filters.attentionSort,
        captureSort: filters.captureSort,
      })}
    >
      <div>
        <strong>{capture.summary}</strong>
        <p>{capture.source}</p>
        {traceSummary ? <p>{traceSummary}</p> : null}
      </div>
      <span className="capture-workspace">{workspaceLabel(capture.workspacePath)}</span>
      <time className="capture-time">{formatDate(capture.capturedAt, locale)}</time>
    </Link>
  )
}

function CaptureDetail({
  capture,
  filters,
  locale,
  text,
}: {
  capture: CapturedResponse
  filters: {
    workspacePath?: string
    source?: string
    status?: string
    query?: string
    attentionSort?: string
    captureSort?: string
  }
  locale: AppLocale
  text: ReturnType<typeof getDictionary>
}) {
  const traceSummary = captureTraceSummary(capture)

  return (
    <section className="panel detail-panel">
      <header className="panel-header">
        <div>
          <p className="eyebrow">{text.capturedResponse}</p>
          <h2>{capture.summary}</h2>
        </div>
        <div className="meta-cluster">
          <span>{capture.source}</span>
          <span>{workspaceLabel(capture.workspacePath)}</span>
          <span>{formatDate(capture.capturedAt, locale)}</span>
        </div>
      </header>

      <div className="item-stack">
        {capture.items.map((item) => (
          <form action={updateItemAction} className="item-card" key={item.id}>
            <input name="itemId" type="hidden" value={item.id} />
            <input name="captureId" type="hidden" value={capture.id} />
            <input name="workspacePath" type="hidden" value={filters.workspacePath ?? ''} />
            <input name="source" type="hidden" value={filters.source ?? ''} />
            <input name="statusFilter" type="hidden" value={filters.status ?? ''} />
            <input name="query" type="hidden" value={filters.query ?? ''} />
            <input name="attentionSort" type="hidden" value={filters.attentionSort ?? ''} />
            <input name="captureSort" type="hidden" value={filters.captureSort ?? ''} />

            <div className="item-top">
              <div>
                <span className={`badge badge-kind ${item.kind}`}>{item.kind}</span>
                <span className={`badge badge-priority ${item.priority}`}>{item.priority}</span>
              </div>
              <span className={`badge badge-status ${item.status}`}>{item.status}</span>
            </div>

            <h3>{item.title}</h3>
            <p className="item-details">{item.details}</p>

            <div className="quick-actions" aria-label="Quick status actions">
              {quickActionValues.map((option) => (
                <button
                  className="quick-action"
                  key={option}
                  name="quickStatus"
                  type="submit"
                  value={option}
                >
                  {option === 'done'
                    ? text.done
                    : option === 'in_progress'
                      ? text.inProgress
                      : option === 'blocked'
                        ? text.blocked
                        : text.dismiss}
                </button>
              ))}
            </div>

            <label className="field">
              <span>{text.status}</span>
              <select defaultValue={item.status} name="status">
                {triageStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>{text.userNote}</span>
              <textarea
                defaultValue={item.userNote ?? ''}
                name="userNote"
                placeholder={text.userNotePlaceholder}
                rows={3}
              />
            </label>

            <button className="action-button" type="submit">
              {text.saveTriage}
            </button>
          </form>
        ))}
      </div>

      {hasCaptureTraceMetadata(capture) ? (
        <details className="detail-disclosure">
          <summary>{text.traceMetadata}</summary>
          <div className="raw-card disclosure-card">
            <div className="raw-header">
              <strong>{text.traceMetadata}</strong>
              <span>{text.traceHelp}</span>
            </div>
            <div className="trace-grid">
              {capture.conversationId ? (
                <div className="trace-card">
                  <strong>{text.conversation}</strong>
                  <code>{capture.conversationId}</code>
                  <p>{text.traceConversationHelp}</p>
                </div>
              ) : null}
              {capture.agentSessionId ? (
                <div className="trace-card">
                  <strong>{text.agentSession}</strong>
                  <code>{capture.agentSessionId}</code>
                  <p>{text.traceSessionHelp}</p>
                </div>
              ) : null}
            </div>
            {traceSummary ? <p className="trace-summary">{traceSummary}</p> : null}
          </div>
        </details>
      ) : null}

      <details className="detail-disclosure">
        <summary>{text.rawResponse}</summary>
        <div className="raw-card disclosure-card">
          <div className="raw-header">
            <strong>{text.rawResponse}</strong>
            <span>{text.immutableRecord}</span>
          </div>
          <pre>{capture.rawResponse}</pre>
        </div>
      </details>
    </section>
  )
}

function SampleCaptureDetail({
  text,
}: {
  text: ReturnType<typeof getDictionary>
}) {
  return (
    <section className="panel detail-panel sample-detail-panel">
      <header className="panel-header">
        <div>
          <p className="eyebrow">{text.selectedPreview}</p>
          <h2>{text.sampleItemTitle}</h2>
        </div>
        <div className="meta-cluster">
          <span>codex</span>
          <span>auto-checklist</span>
          <span>{text.samplePreview}</span>
        </div>
      </header>

      <div className="raw-card">
        <div className="raw-header">
          <strong>{text.decisionContext}</strong>
          <span>{text.previewOnly}</span>
        </div>
        <p className="item-details">{text.sampleDetailBody}</p>
      </div>

      <div className="item-stack">
        <article className="item-card">
          <div className="item-top">
            <div>
              <span className="badge badge-kind needs_human">needs_human</span>
              <span className="badge badge-priority high">high</span>
            </div>
            <span className="badge badge-status open">open</span>
          </div>

          <h3>{text.sampleItemTitle}</h3>
          <p className="item-details">{text.sampleItemDetails}</p>

          <div className="quick-actions" aria-label="Quick status actions">
            {quickActionValues.map((option) => (
              <button className="quick-action" disabled key={option} type="button">
                {option === 'done'
                  ? text.done
                  : option === 'in_progress'
                    ? text.inProgress
                    : option === 'blocked'
                      ? text.blocked
                      : text.dismiss}
              </button>
            ))}
          </div>

          <label className="field">
            <span>{text.status}</span>
            <select defaultValue="open" disabled>
              <option value="open">open</option>
              <option value="in_progress">in_progress</option>
              <option value="blocked">blocked</option>
              <option value="done">done</option>
              <option value="dismissed">dismissed</option>
            </select>
          </label>

          <label className="field">
            <span>{text.userNote}</span>
            <textarea defaultValue={text.sampleNote} disabled rows={3} />
          </label>

          <button className="action-button" type="button" disabled>
            {text.saveTriage}
          </button>
        </article>
      </div>
    </section>
  )
}

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = searchParams ? await searchParams : undefined
  const cookieStore = await cookies()
  const headerStore = await headers()
  const locale = getPreferredLocale(
    cookieStore.get('ui-language')?.value,
    headerStore.get('accept-language'),
  )
  const text = getDictionary(locale)
  const initialTheme = (cookieStore.get('ui-theme')?.value as ThemeMode | undefined) ?? 'system'
  const initialAccent = (cookieStore.get('ui-accent')?.value as AccentMode | undefined) ?? 'amber'
  const initialFontScale =
    (cookieStore.get('ui-font-scale')?.value as FontScale | undefined) ?? 'md'
  const filters = {
    workspacePath: normalize(params?.workspacePath),
    source: normalize(params?.source),
    status: normalizeAttentionStatus(params?.status),
    query: normalize(params?.query),
    attentionSort: normalizeAttentionSort(params?.attentionSort),
    captureSort: normalizeCaptureSort(params?.captureSort),
  }
  const localizedAttentionStatusOptions = attentionStatusOptions.map((option) => ({
    value: option.value,
    label:
      option.value === 'active'
        ? locale === 'ko'
          ? '열린 항목 전체'
          : locale === 'ja'
            ? '進行中すべて'
            : locale === 'zh-CN'
              ? '全部进行中'
              : locale === 'de'
                ? 'Alle aktiven'
                : locale === 'fr'
                  ? 'Tous actifs'
                  : 'Any active'
        : option.value === 'open'
          ? text.statsOpen
          : option.value === 'in_progress'
            ? text.inProgress
            : text.blocked,
  }))
  const localizedAttentionSortOptions = attentionSortOptions.map((option) => ({
    value: option.value,
    label:
      option.value === 'priority'
        ? locale === 'ko'
          ? '우선순위 먼저'
          : locale === 'ja'
            ? '優先度順'
            : locale === 'zh-CN'
              ? '按优先级'
              : locale === 'de'
                ? 'Priorität zuerst'
                : locale === 'fr'
                  ? 'Priorité d’abord'
                  : 'Urgency first'
        : locale === 'ko'
          ? '최근 업데이트 순'
          : locale === 'ja'
            ? '更新順'
            : locale === 'zh-CN'
              ? '按更新时间'
              : locale === 'de'
                ? 'Zuletzt aktualisiert'
                : locale === 'fr'
                  ? 'Mise à jour récente'
                  : 'Recently updated',
  }))
  const localizedCaptureSortOptions = captureSortOptions.map((option) => ({
    value: option.value,
    label:
      option.value === 'captured_at_desc'
        ? locale === 'ko'
          ? '최신순'
          : locale === 'ja'
            ? '新しい順'
            : locale === 'zh-CN'
              ? '最新优先'
              : locale === 'de'
                ? 'Neueste zuerst'
                : locale === 'fr'
                  ? 'Les plus récents'
                  : 'Newest first'
        : locale === 'ko'
          ? '오래된 순'
          : locale === 'ja'
            ? '古い順'
            : locale === 'zh-CN'
              ? '最旧优先'
              : locale === 'de'
                ? 'Älteste zuerst'
                : locale === 'fr'
                  ? 'Les plus anciens'
                  : 'Oldest first',
  }))
  const dashboard = await getDashboardSnapshot({
    workspacePath: filters.workspacePath,
    source: filters.source,
    status: filters.status,
    searchQuery: filters.query,
    attentionSort: filters.attentionSort,
    captureSort: filters.captureSort,
  })
  const requestedCaptureId = normalize(params?.captureId)

  let selectedCapture: CapturedResponse | null = null

  if (requestedCaptureId) {
    try {
      const requestedCapture = await getCapture(requestedCaptureId)

      if (captureMatchesFilters(requestedCapture, filters)) {
        selectedCapture = requestedCapture
      } else if (dashboard.attentionItems[0]) {
        try {
          selectedCapture = await getCapture(dashboard.attentionItems[0].captureId)
        } catch {
          selectedCapture = null
        }
      }
    } catch {
      selectedCapture = null
    }
  } else if (dashboard.attentionItems[0]) {
    try {
      selectedCapture = await getCapture(dashboard.attentionItems[0].captureId)
    } catch {
      selectedCapture = null
    }
  }

  const hasFilters = Boolean(
    filters.workspacePath || filters.source || filters.query || filters.status !== 'active',
  )
  const hasAdvancedFilters = Boolean(filters.workspacePath || filters.source)
  const activeCaptureId = selectedCapture?.id ?? null
  const briefingCopy = dashboard.briefing ? getBriefingCopy(locale) : null

  return (
    <main className="dashboard-shell">
      <div className="shell-topbar">
        <div className="shell-brand">
          <p className="eyebrow">Auto Checklist</p>
        </div>
        <UiPreferences
          initialAccent={initialAccent}
          initialFontScale={initialFontScale}
          initialLocale={locale}
          initialTheme={initialTheme}
          labels={{
            theme: text.theme,
            settings: text.settings,
            resetPreferences: text.resetPreferences,
            accent: text.accent,
            fontSize: text.fontSize,
            language: text.language,
            light: text.light,
            dark: text.dark,
            system: text.system,
            small: text.small,
            medium: text.medium,
            large: text.large,
            amber: text.amber,
            blue: text.blue,
            mint: text.mint,
          }}
        />
      </div>

      <section className="hero-card">
        <div>
          <h1>{briefingCopy?.heroTitle ?? text.pageTitle}</h1>
        </div>
        <p className="lead">{briefingCopy?.heroLead ?? text.pageLead}</p>
      </section>

      {dashboard.briefing ? <BriefingBoard briefing={dashboard.briefing} locale={locale} /> : null}

      <section className="summary-grid summary-strip" aria-label="Queue stats">
        <article className="summary-card">
          <span>{text.statsOpen}</span>
          <strong>{dashboard.summary.open}</strong>
        </article>
        <article className="summary-card">
          <span>{text.statsNeedsHuman}</span>
          <strong>{dashboard.summary.needsHuman}</strong>
        </article>
        <article className="summary-card">
          <span>{text.statsCaptures}</span>
          <strong>{dashboard.summary.captures}</strong>
        </article>
      </section>

      <section className="panel utility-panel">
        <form action="/" method="get" className="utility-form">
          <input name="captureId" type="hidden" value={activeCaptureId ?? ''} />
          <label className="field utility-search">
            <span>{text.search}</span>
            <input
              defaultValue={filters.query ?? ''}
              name="query"
              placeholder={`${text.search}...`}
            />
          </label>

          <label className="field utility-status">
            <span>{text.status}</span>
            <select defaultValue={filters.status} name="status">
              {localizedAttentionStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="utility-actions">
            <details className="filters-disclosure" open={hasAdvancedFilters}>
              <summary>{text.filters}</summary>
              <div className="advanced-filter-grid">
                <label className="field">
                  <span>{text.workspace}</span>
                  <input
                    defaultValue={filters.workspacePath ?? ''}
                    name="workspacePath"
                    placeholder="/Users/minseok/git/auto-checklist"
                  />
                </label>

                <label className="field">
                  <span>{text.source}</span>
                  <input defaultValue={filters.source ?? ''} name="source" placeholder="codex" />
                </label>
              </div>
            </details>
            <button className="action-button utility-submit" type="submit">
              {text.apply}
            </button>
            <Link
              className="reset-link"
              href={buildHref({
                attentionSort: filters.attentionSort,
                captureSort: filters.captureSort,
              })}
            >
              {text.clearFilters}
            </Link>
          </div>
        </form>

        {hasFilters ? (
          <div className="filter-summary utility-filter-summary">
            <FilterChip
              active={filters.query !== undefined}
              label={text.search}
              value={filters.query ?? 'any'}
            />
            <FilterChip
              active={filters.workspacePath !== undefined}
              label={text.workspace}
              value={filters.workspacePath ?? 'any'}
            />
            <FilterChip
              active={filters.source !== undefined}
              label={text.source}
              value={filters.source ?? 'any'}
            />
            <FilterChip
              active={filters.status !== 'active'}
              label={text.status}
              value={filters.status}
            />
          </div>
        ) : null}
      </section>

      <section className="dashboard-grid">
        <section className="panel queue-panel">
          <header className="panel-header">
            <div>
              <p className="eyebrow">{text.queueEyebrow}</p>
              <h2>{text.queueTitle}</h2>
            </div>
            <OrderForm
              captureId={activeCaptureId}
              filters={filters}
              label={text.queueOrder}
              name="attentionSort"
              options={localizedAttentionSortOptions}
              value={filters.attentionSort}
            />
          </header>

          {dashboard.attentionItems.length === 0 ? (
            <div className="attention-list">
              <div className="empty-panel sample-panel">
                <p className="sample-label">{text.previewItems}</p>
                <strong>{hasFilters ? text.noMatchingItems : text.noLiveItems}</strong>
                <p>{text.previewHelp}</p>
              </div>
              {sampleAttentionItems.map((item) => (
                <article className="attention-card is-sample" key={item.id}>
                  <div className="item-top">
                    <div>
                      <span className={`badge badge-priority ${item.priority}`}>
                        {item.priority}
                      </span>
                      <span className="badge badge-kind needs_human">{text.previewOnly}</span>
                    </div>
                    <span className={`badge badge-status ${item.status}`}>{item.status}</span>
                  </div>
                  <strong>{item.title}</strong>
                  <footer>
                    <span>{item.source}</span>
                    <span>{workspaceLabel(item.workspacePath)}</span>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <div className="attention-list">
              {dashboard.attentionItems.map((item) => (
                <Link
                  className={`attention-card${item.captureId === activeCaptureId ? ' is-active' : ''}`}
                  href={buildHref({
                    captureId: item.captureId,
                    workspacePath: filters.workspacePath,
                    source: filters.source,
                    status: filters.status,
                    query: filters.query,
                    attentionSort: filters.attentionSort,
                    captureSort: filters.captureSort,
                  })}
                  key={item.id}
                >
                  <div className="item-top">
                    <div>
                      <span className={`badge badge-priority ${item.priority}`}>
                        {item.priority}
                      </span>
                      <span className="badge badge-kind needs_human">needs_human</span>
                    </div>
                    <span className={`badge badge-status ${item.status}`}>{item.status}</span>
                  </div>
                  <strong>{item.title}</strong>
                  <footer>
                    <span>{item.source}</span>
                    <span>{workspaceLabel(item.workspacePath)}</span>
                  </footer>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="column-stack">
          {selectedCapture ? (
            <CaptureDetail
              capture={selectedCapture}
              filters={filters}
              locale={locale}
              text={text}
            />
          ) : (
            <SampleCaptureDetail text={text} />
          )}
        </div>
      </section>

      <section className="panel secondary-panel">
        <header className="panel-header">
          <div>
            <p className="eyebrow">{text.recentEyebrow}</p>
            <h2>{text.recentTitle}</h2>
          </div>
          <OrderForm
            captureId={activeCaptureId}
            filters={filters}
            label={text.recentCaptureOrder}
            name="captureSort"
            options={localizedCaptureSortOptions}
            value={filters.captureSort}
          />
        </header>

        {dashboard.recentCaptures.length === 0 ? (
          <div className="empty-panel">
            <strong>{text.noCaptures}</strong>
            <p>{text.noCapturesHelp}</p>
          </div>
        ) : (
          <div className="capture-list">
            {dashboard.recentCaptures.map((capture) => (
              <CaptureLink
                active={capture.id === activeCaptureId}
                capture={capture}
                filters={filters}
                key={capture.id}
                locale={locale}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
