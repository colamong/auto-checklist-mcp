import Link from 'next/link'
import {
  type CaptureRecord,
  type CapturedResponse,
  type ChecklistStatus,
} from '@auto-checklist/core'
import { getCapture, getDashboardSnapshot } from '@auto-checklist/core/server'
import { updateItemAction } from './actions'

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

const triageStatusOptions: ChecklistStatus[] = [
  'open',
  'in_progress',
  'blocked',
  'done',
  'dismissed',
]

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function workspaceLabel(workspacePath: string) {
  const segments = workspacePath.split('/').filter(Boolean)
  return segments.at(-1) ?? workspacePath
}

function normalize(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0]?.trim() || undefined
  }

  return value?.trim() || undefined
}

function normalizeAttentionStatus(
  value: string | string[] | undefined,
): AttentionStatusFilter {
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

function buildHref(
  params: {
    captureId?: string
    workspacePath?: string
    source?: string
    status?: string
  },
) {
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

  const search = searchParams.toString()
  return search ? `/?${search}` : '/'
}

function captureMatchesFilters(
  capture: CapturedResponse,
  filters: {
    workspacePath?: string
    source?: string
    status: AttentionStatusFilter
  },
) {
  if (filters.workspacePath && capture.workspacePath !== filters.workspacePath) {
    return false
  }

  if (filters.source && capture.source !== filters.source) {
    return false
  }

  if (filters.status === 'active') {
    return capture.items.some(
      (item) =>
        item.kind === 'needs_human' &&
        (item.status === 'open' ||
          item.status === 'in_progress' ||
          item.status === 'blocked'),
    )
  }

  return capture.items.some(
    (item) => item.kind === 'needs_human' && item.status === filters.status,
  )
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

function CaptureLink({
  capture,
  active,
  filters,
}: {
  capture: CaptureRecord
  active: boolean
  filters: { workspacePath?: string; source?: string; status?: string }
}) {
  return (
    <Link
      className={`capture-link${active ? ' is-active' : ''}`}
      href={buildHref({
        captureId: capture.id,
        workspacePath: filters.workspacePath,
        source: filters.source,
        status: filters.status,
      })}
    >
      <div>
        <strong>{capture.summary}</strong>
        <p>{capture.source}</p>
      </div>
      <span>{workspaceLabel(capture.workspacePath)}</span>
    </Link>
  )
}

function CaptureDetail({
  capture,
  filters,
}: {
  capture: CapturedResponse
  filters: { workspacePath?: string; source?: string; status?: string }
}) {
  return (
    <section className="panel detail-panel">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Captured response</p>
          <h2>{capture.summary}</h2>
        </div>
        <div className="meta-cluster">
          <span>{capture.source}</span>
          <span>{workspaceLabel(capture.workspacePath)}</span>
          <span>{formatDate(capture.capturedAt)}</span>
        </div>
      </header>

      <div className="raw-card">
        <div className="raw-header">
          <strong>Raw response</strong>
          <span>Immutable record</span>
        </div>
        <pre>{capture.rawResponse}</pre>
      </div>

      <div className="item-stack">
        {capture.items.map((item) => (
          <form action={updateItemAction} className="item-card" key={item.id}>
            <input name="itemId" type="hidden" value={item.id} />
            <input name="captureId" type="hidden" value={capture.id} />
            <input
              name="workspacePath"
              type="hidden"
              value={filters.workspacePath ?? ''}
            />
            <input name="source" type="hidden" value={filters.source ?? ''} />
            <input name="statusFilter" type="hidden" value={filters.status ?? ''} />

            <div className="item-top">
              <div>
                <span className={`badge badge-kind ${item.kind}`}>{item.kind}</span>
                <span className={`badge badge-priority ${item.priority}`}>
                  {item.priority}
                </span>
              </div>
              <span className={`badge badge-status ${item.status}`}>{item.status}</span>
            </div>

            <h3>{item.title}</h3>
            <p className="item-details">{item.details}</p>

            <label className="field">
              <span>Status</span>
              <select defaultValue={item.status} name="status">
                {triageStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>User note</span>
              <textarea
                defaultValue={item.userNote ?? ''}
                name="userNote"
                placeholder="사람이 직접 확인한 내용이나 결정 메모"
                rows={3}
              />
            </label>

            <button className="action-button" type="submit">
              Save triage
            </button>
          </form>
        ))}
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
  const filters = {
    workspacePath: normalize(params?.workspacePath),
    source: normalize(params?.source),
    status: normalizeAttentionStatus(params?.status),
  }
  const dashboard = await getDashboardSnapshot(filters)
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

  const hasFilters = Boolean(filters.workspacePath || filters.source || filters.status !== 'active')
  const activeCaptureId = selectedCapture?.id ?? null

  return (
    <main className="dashboard-shell">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Local MCP checklist</p>
          <h1>에이전트가 남긴 후속 작업을 로컬에서 놓치지 않게 관리한다</h1>
        </div>
        <p className="lead">
          Codex, Claude Code 같은 코딩 에이전트의 답변 전문과 요약, 사람
          확인이 필요한 항목을 하나의 capture로 저장하고 triage한다.
        </p>
      </section>

      <section className="summary-grid">
        <article className="summary-card">
          <span>Open items</span>
          <strong>{dashboard.summary.open}</strong>
        </article>
        <article className="summary-card">
          <span>Needs human</span>
          <strong>{dashboard.summary.needsHuman}</strong>
        </article>
        <article className="summary-card">
          <span>Recent captures</span>
          <strong>{dashboard.summary.captures}</strong>
        </article>
      </section>

      <section className="panel">
        <header className="panel-header">
          <div>
            <p className="eyebrow">Attention queue</p>
            <h2>사람 확인이 필요한 항목</h2>
          </div>
          <form action="/" method="get" className="filter-form">
            <input
              name="captureId"
              type="hidden"
              value={activeCaptureId ?? ''}
            />
            <label className="field">
              <span>Workspace</span>
              <input
                defaultValue={filters.workspacePath ?? ''}
                name="workspacePath"
                placeholder="/Users/minseok/git/auto-checklist"
              />
            </label>

            <label className="field">
              <span>Source</span>
              <input
                defaultValue={filters.source ?? ''}
                name="source"
                placeholder="codex"
              />
            </label>

            <label className="field">
              <span>Status</span>
              <select defaultValue={filters.status} name="status">
                {attentionStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="filter-actions">
              <button className="action-button" type="submit">
                Apply filters
              </button>
              <Link className="reset-link" href="/">
                Clear
              </Link>
            </div>
          </form>
        </header>

        <div className="filter-summary">
          <FilterChip
            active={filters.workspacePath !== undefined}
            label="workspace"
            value={filters.workspacePath ?? 'any'}
          />
          <FilterChip
            active={filters.source !== undefined}
            label="source"
            value={filters.source ?? 'any'}
          />
          <FilterChip
            active={filters.status !== 'active'}
            label="status"
            value={filters.status}
          />
        </div>

        {dashboard.attentionItems.length === 0 ? (
          <div className="empty-panel">
            <strong>
              {hasFilters ? '필터에 맞는 attention item이 없습니다.' : '저장된 attention item이 없습니다.'}
            </strong>
            <p>
              {hasFilters
                ? '필터를 조정하면 SQLite-backed attention queue가 다시 표시됩니다.'
                : 'MCP `capture_handoff` 도구 호출 후 이 큐에 항목이 나타납니다.'}
            </p>
          </div>
        ) : (
          <div className="attention-list">
            {dashboard.attentionItems.map((item) => (
              <Link
                className="attention-card"
                href={buildHref({
                  captureId: item.captureId,
                  workspacePath: filters.workspacePath,
                  source: filters.source,
                  status: filters.status,
                })}
                key={item.id}
              >
                <div className="item-top">
                  <div>
                    <span className={`badge badge-priority ${item.priority}`}>
                      {item.priority}
                    </span>
                    <span className="badge badge-kind needs_human">
                      needs_human
                    </span>
                  </div>
                  <span className={`badge badge-status ${item.status}`}>
                    {item.status}
                  </span>
                </div>
                <strong>{item.title}</strong>
                <p>{item.captureSummary}</p>
                <footer>
                  <span>{workspaceLabel(item.workspacePath)}</span>
                  <span>{item.source}</span>
                </footer>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <header className="panel-header">
          <div>
            <p className="eyebrow">Recent captures</p>
            <h2>최근 저장된 답변</h2>
          </div>
        </header>

        {dashboard.recentCaptures.length === 0 ? (
          <div className="empty-panel">
            <strong>아직 저장된 capture가 없습니다.</strong>
            <p>로컬 MCP 서버를 실행하고 첫 handoff를 저장하면 여기에 나타납니다.</p>
          </div>
        ) : (
          <div className="capture-list">
            {dashboard.recentCaptures.map((capture) => (
              <CaptureLink
                active={capture.id === activeCaptureId}
                capture={capture}
                filters={filters}
                key={capture.id}
              />
            ))}
          </div>
        )}
      </section>

      {selectedCapture ? (
        <CaptureDetail capture={selectedCapture} filters={filters} />
      ) : (
        <section className="panel detail-panel empty-panel">
          <strong>선택된 capture가 없습니다.</strong>
          <p>좌측 목록에서 capture를 선택하면 원문과 triage 폼이 나타납니다.</p>
        </section>
      )}
    </main>
  )
}
