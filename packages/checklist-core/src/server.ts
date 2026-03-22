import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import { mkdir } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import {
  type AttentionItem,
  type CaptureInput,
  type CaptureRecord,
  type CapturedResponse,
  type ExportSnapshot,
  type ChecklistItem,
  type ChecklistStatus,
  isActiveStatus,
  summarizeAttentionItems,
} from './index'

interface ListAttentionItemsOptions {
  workspacePath?: string
  source?: string
  status?: 'active' | ChecklistStatus
  searchQuery?: string
  sort?: 'priority' | 'updated_at'
  limit?: number
}

interface DashboardSnapshotOptions {
  workspacePath?: string
  source?: string
  status?: 'active' | ChecklistStatus
  searchQuery?: string
  attentionSort?: 'priority' | 'updated_at'
  captureSort?: 'captured_at_desc' | 'captured_at_asc'
  limit?: number
}

export interface StorageInfo {
  root: string
  databasePath: string
  backupDirectory: string
  exportDirectory: string
}

function getStorageRoot() {
  return process.env.AUTO_CHECKLIST_HOME ?? path.join(os.homedir(), '.auto-checklist')
}

function getDatabasePath() {
  return path.join(getStorageRoot(), 'auto-checklist.db')
}

function getBackupDirectory() {
  return path.join(getStorageRoot(), 'backups')
}

function getExportDirectory() {
  return path.join(getStorageRoot(), 'exports')
}

function getTimestampSlug() {
  return new Date().toISOString().replace(/[:.]/g, '-')
}

function quoteSqlLiteral(value: string) {
  return `'${value.replace(/'/g, "''")}'`
}

function buildSearchPattern(value: string) {
  return `%${value.trim().toLocaleLowerCase()}%`
}

function normalizeOptionalTraceMetadata(value: unknown) {
  if (typeof value !== 'string') {
    return undefined
  }

  const normalized = value.trim()
  return normalized.length > 0 ? normalized : undefined
}

function ensureStorageRoot() {
  const root = getStorageRoot()

  if (!fs.existsSync(root)) {
    fs.mkdirSync(root, { recursive: true })
  }

  return root
}

function getDatabase() {
  ensureStorageRoot()
  const database = new DatabaseSync(getDatabasePath())
  database.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS captures (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL,
      workspace_path TEXT NOT NULL,
      summary TEXT NOT NULL,
      raw_response TEXT NOT NULL,
      captured_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      conversation_id TEXT,
      agent_session_id TEXT
    );

    CREATE TABLE IF NOT EXISTS checklist_items (
      id TEXT PRIMARY KEY,
      capture_id TEXT NOT NULL,
      title TEXT NOT NULL,
      details TEXT NOT NULL,
      kind TEXT NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      source TEXT NOT NULL,
      user_note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (capture_id) REFERENCES captures(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_captures_workspace_captured_at
      ON captures(workspace_path, captured_at DESC);
    CREATE INDEX IF NOT EXISTS idx_checklist_items_status_kind_priority_updated
      ON checklist_items(status, kind, priority, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_checklist_items_capture_id
      ON checklist_items(capture_id);
  `)

  return database
}

function mapCaptureRecord(row: Record<string, unknown>): CaptureRecord {
  return {
    id: String(row.id),
    source: String(row.source),
    workspacePath: String(row.workspace_path),
    summary: String(row.summary),
    rawResponse: String(row.raw_response),
    capturedAt: String(row.captured_at),
    createdAt: String(row.created_at),
    conversationId: normalizeOptionalTraceMetadata(row.conversation_id),
    agentSessionId: normalizeOptionalTraceMetadata(row.agent_session_id),
  }
}

function mapChecklistItem(row: Record<string, unknown>): ChecklistItem {
  return {
    id: String(row.id),
    captureId: String(row.capture_id),
    title: String(row.title),
    details: String(row.details),
    kind: row.kind as ChecklistItem['kind'],
    status: row.status as ChecklistStatus,
    priority: row.priority as ChecklistItem['priority'],
    source: String(row.source),
    userNote: row.user_note === null ? null : String(row.user_note),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }
}

function mapAttentionItem(row: Record<string, unknown>): AttentionItem {
  return {
    ...mapChecklistItem(row),
    captureSummary: String(row.capture_summary),
    workspacePath: String(row.workspace_path),
    capturedAt: String(row.captured_at),
  }
}

export async function ensureStorageReady() {
  const { root } = getStorageInfo()
  await mkdir(root, { recursive: true })
  const database = getDatabase()
  database.close()
  return {
    root,
    databasePath: getDatabasePath(),
  }
}

export function getStorageInfo(): StorageInfo {
  return {
    root: getStorageRoot(),
    databasePath: getDatabasePath(),
    backupDirectory: getBackupDirectory(),
    exportDirectory: getExportDirectory(),
  }
}

export async function createDatabaseBackup(destinationPath?: string) {
  const info = getStorageInfo()
  const database = getDatabase()
  const resolvedDestination = path.resolve(
    destinationPath ??
      path.join(info.backupDirectory, `auto-checklist-backup-${getTimestampSlug()}.sqlite`),
  )

  await mkdir(path.dirname(resolvedDestination), { recursive: true })

  try {
    await fs.promises.access(resolvedDestination)
    throw new Error(`Backup destination already exists: ${resolvedDestination}`)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      database.close()
      throw error
    }
  }

  try {
    database.exec(`VACUUM INTO ${quoteSqlLiteral(resolvedDestination)}`)
    return {
      ...info,
      backupPath: resolvedDestination,
    }
  } finally {
    database.close()
  }
}

export async function exportDataSnapshot(destinationPath?: string) {
  const info = getStorageInfo()
  const database = getDatabase()
  const resolvedDestination = path.resolve(
    destinationPath ??
      path.join(info.exportDirectory, `auto-checklist-export-${getTimestampSlug()}.json`),
  )

  await mkdir(path.dirname(resolvedDestination), { recursive: true })

  try {
    await fs.promises.access(resolvedDestination)
    throw new Error(`Export destination already exists: ${resolvedDestination}`)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      database.close()
      throw error
    }
  }

  const captureRows = database
    .prepare(`
      SELECT *
      FROM captures
      ORDER BY captured_at DESC
    `)
    .all() as Array<Record<string, unknown>>

  const checklistItemRows = database
    .prepare(`
      SELECT *
      FROM checklist_items
      ORDER BY created_at ASC
    `)
    .all() as Array<Record<string, unknown>>

  const checklistItems = checklistItemRows.map(mapChecklistItem)
  const itemsByCaptureId = new Map<string, ChecklistItem[]>()

  for (const item of checklistItems) {
    const existingItems = itemsByCaptureId.get(item.captureId)

    if (existingItems) {
      existingItems.push(item)
    } else {
      itemsByCaptureId.set(item.captureId, [item])
    }
  }

  const captures = captureRows.map((row) => {
    const capture = mapCaptureRecord(row)
    return {
      ...capture,
      items: itemsByCaptureId.get(capture.id) ?? [],
    }
  })

  const snapshot: ExportSnapshot = {
    kind: 'auto-checklist.export',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    counts: {
      captures: captures.length,
      items: checklistItems.length,
    },
    captures,
  }

  try {
    await fs.promises.writeFile(resolvedDestination, JSON.stringify(snapshot, null, 2))
    return {
      ...info,
      exportPath: resolvedDestination,
      snapshot,
    }
  } finally {
    database.close()
  }
}

export async function captureHandoff(input: CaptureInput) {
  const database = getDatabase()
  const now = new Date().toISOString()
  const captureId = `capture_${Date.now()}_${randomUUID().slice(0, 8)}`
  const capturedAt = input.capturedAt ?? now
  const conversationId = normalizeOptionalTraceMetadata(input.conversationId)
  const agentSessionId = normalizeOptionalTraceMetadata(input.agentSessionId)

  database.exec('BEGIN')

  try {
    database
      .prepare(`
        INSERT INTO captures (
          id,
          source,
          workspace_path,
          summary,
          raw_response,
          captured_at,
          created_at,
          conversation_id,
          agent_session_id
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        captureId,
        input.source,
        input.workspacePath,
        input.summary,
        input.rawResponse,
        capturedAt,
        now,
        conversationId ?? null,
        agentSessionId ?? null,
      )

    const insertItem = database.prepare(`
      INSERT INTO checklist_items (
        id,
        capture_id,
        title,
        details,
        kind,
        status,
        priority,
        source,
        user_note,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    for (const item of input.items) {
      const itemId = `item_${randomUUID().slice(0, 8)}`
      insertItem.run(
        itemId,
        captureId,
        item.title,
        item.details,
        item.kind,
        'open',
        item.priority,
        input.source,
        null,
        now,
        now,
      )
    }

    database.exec('COMMIT')
  } catch (error) {
    database.exec('ROLLBACK')
    database.close()
    throw error
  }

  database.close()

  const capture = await getCapture(captureId)
  const attentionItems = await listAttentionItems({ limit: 200 })

  return {
    capture,
    databasePath: getDatabasePath(),
    itemCount: capture.items.length,
    openCount: attentionItems.filter((item) => isActiveStatus(item.status)).length,
  }
}

export async function listAttentionItems(options: ListAttentionItemsOptions = {}) {
  const database = getDatabase()
  const conditions = [`checklist_items.kind = 'needs_human'`]
  const parameters: Array<string | number> = []

  if (options.status && options.status !== 'active') {
    conditions.push('checklist_items.status = ?')
    parameters.push(options.status)
  } else {
    conditions.push(`checklist_items.status IN ('open', 'in_progress', 'blocked')`)
  }

  if (options.workspacePath) {
    conditions.push('captures.workspace_path = ?')
    parameters.push(options.workspacePath)
  }

  if (options.source) {
    conditions.push('captures.source = ?')
    parameters.push(options.source)
  }

  if (options.searchQuery) {
    const searchPattern = buildSearchPattern(options.searchQuery)
    conditions.push(`
      (
        LOWER(captures.summary) LIKE ?
        OR LOWER(checklist_items.title) LIKE ?
        OR LOWER(COALESCE(captures.conversation_id, '')) LIKE ?
        OR LOWER(COALESCE(captures.agent_session_id, '')) LIKE ?
      )
    `)
    parameters.push(searchPattern, searchPattern, searchPattern, searchPattern)
  }

  parameters.push(options.limit ?? 25)

  const orderBy =
    options.sort === 'updated_at'
      ? `
        checklist_items.updated_at DESC,
        CASE checklist_items.priority
          WHEN 'critical' THEN 4
          WHEN 'high' THEN 3
          WHEN 'medium' THEN 2
          ELSE 1
        END DESC
      `
      : `
        CASE checklist_items.priority
          WHEN 'critical' THEN 4
          WHEN 'high' THEN 3
          WHEN 'medium' THEN 2
          ELSE 1
        END DESC,
        checklist_items.updated_at DESC
      `

  const rows = database
    .prepare(`
      SELECT
        checklist_items.*,
        captures.summary AS capture_summary,
        captures.workspace_path,
        captures.captured_at
      FROM checklist_items
      JOIN captures ON captures.id = checklist_items.capture_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
      LIMIT ?
    `)
    .all(...parameters) as Array<Record<string, unknown>>

  database.close()

  return rows.map(mapAttentionItem)
}

export async function listRecentCaptures(options: {
  limit?: number
  workspacePath?: string
  source?: string
  searchQuery?: string
  sort?: 'captured_at_desc' | 'captured_at_asc'
} = {}) {
  const database = getDatabase()
  const conditions: string[] = []
  const parameters: Array<string | number> = []

  if (options.workspacePath) {
    conditions.push('captures.workspace_path = ?')
    parameters.push(options.workspacePath)
  }

  if (options.source) {
    conditions.push('captures.source = ?')
    parameters.push(options.source)
  }

  if (options.searchQuery) {
    const searchPattern = buildSearchPattern(options.searchQuery)
    conditions.push(`
      (
        LOWER(captures.summary) LIKE ?
        OR LOWER(checklist_items.title) LIKE ?
        OR LOWER(COALESCE(captures.conversation_id, '')) LIKE ?
        OR LOWER(COALESCE(captures.agent_session_id, '')) LIKE ?
      )
    `)
    parameters.push(searchPattern, searchPattern, searchPattern, searchPattern)
  }

  parameters.push(options.limit ?? 12)

  const rows = database
    .prepare(`
      SELECT DISTINCT captures.*
      FROM captures
      LEFT JOIN checklist_items ON checklist_items.capture_id = captures.id
      ${conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''}
      ORDER BY captures.captured_at ${
        options.sort === 'captured_at_asc' ? 'ASC' : 'DESC'
      }
      LIMIT ?
    `)
    .all(...parameters) as Array<Record<string, unknown>>

  database.close()

  return rows.map(mapCaptureRecord)
}

export async function getCapture(captureId: string): Promise<CapturedResponse> {
  const database = getDatabase()
  const captureRow = database.prepare('SELECT * FROM captures WHERE id = ?').get(captureId) as
    | Record<string, unknown>
    | undefined

  if (!captureRow) {
    database.close()
    throw new Error(`Capture not found: ${captureId}`)
  }

  const itemRows = database
    .prepare(`
      SELECT *
      FROM checklist_items
      WHERE capture_id = ?
      ORDER BY created_at ASC
    `)
    .all(captureId) as Array<Record<string, unknown>>

  database.close()

  return {
    ...mapCaptureRecord(captureRow),
    items: itemRows.map(mapChecklistItem),
  }
}

export async function updateItemStatus(input: {
  itemId: string
  status: ChecklistStatus
  userNote?: string
}) {
  const database = getDatabase()
  const now = new Date().toISOString()
  const existing = database
    .prepare('SELECT * FROM checklist_items WHERE id = ?')
    .get(input.itemId) as Record<string, unknown> | undefined

  if (!existing) {
    database.close()
    throw new Error(`Checklist item not found: ${input.itemId}`)
  }

  database
    .prepare(`
      UPDATE checklist_items
      SET status = ?, user_note = ?, updated_at = ?
      WHERE id = ?
    `)
    .run(input.status, input.userNote?.trim() || null, now, input.itemId)

  const updated = database
    .prepare('SELECT * FROM checklist_items WHERE id = ?')
    .get(input.itemId) as Record<string, unknown>

  database.close()

  return mapChecklistItem(updated)
}

export async function getDashboardSnapshot(options: DashboardSnapshotOptions = {}) {
  const attentionItems = await listAttentionItems({
    workspacePath: options.workspacePath,
    source: options.source,
    status: options.status,
    searchQuery: options.searchQuery,
    sort: options.attentionSort,
    limit: options.limit ?? 12,
  })
  const recentCaptures = await listRecentCaptures({
    limit: options.limit ?? 12,
    workspacePath: options.workspacePath,
    source: options.source,
    searchQuery: options.searchQuery,
    sort: options.captureSort,
  })
  const allActiveItems = await listAllActiveItems({
    workspacePath: options.workspacePath,
    source: options.source,
    status: options.status,
    searchQuery: options.searchQuery,
  })

  return {
    summary: {
      ...summarizeAttentionItems(allActiveItems),
      captures: recentCaptures.length,
    },
    attentionItems,
    recentCaptures,
  }
}

async function listAllActiveItems(options: {
  workspacePath?: string
  source?: string
  status?: 'active' | ChecklistStatus
  searchQuery?: string
}) {
  const database = getDatabase()
  const conditions = [`checklist_items.kind = 'needs_human'`]
  const parameters: Array<string | number> = []

  if (options.status && options.status !== 'active') {
    conditions.push('checklist_items.status = ?')
    parameters.push(options.status)
  } else {
    conditions.push(`checklist_items.status IN ('open', 'in_progress', 'blocked')`)
  }

  if (options.workspacePath) {
    conditions.push('captures.workspace_path = ?')
    parameters.push(options.workspacePath)
  }

  if (options.source) {
    conditions.push('captures.source = ?')
    parameters.push(options.source)
  }

  if (options.searchQuery) {
    const searchPattern = buildSearchPattern(options.searchQuery)
    conditions.push(`
      (
        LOWER(captures.summary) LIKE ?
        OR LOWER(checklist_items.title) LIKE ?
        OR LOWER(COALESCE(captures.conversation_id, '')) LIKE ?
        OR LOWER(COALESCE(captures.agent_session_id, '')) LIKE ?
      )
    `)
    parameters.push(searchPattern, searchPattern, searchPattern, searchPattern)
  }

  const rows = database
    .prepare(`
      SELECT checklist_items.*
      FROM checklist_items
      JOIN captures ON captures.id = checklist_items.capture_id
      WHERE ${conditions.join(' AND ')}
    `)
    .all(...parameters) as Array<Record<string, unknown>>

  database.close()

  return rows.map(mapChecklistItem)
}

export async function listAllCaptures() {
  const database = getDatabase()
  const rows = database
    .prepare(`
      SELECT *
      FROM captures
      ORDER BY captured_at DESC
    `)
    .all() as Array<Record<string, unknown>>

  database.close()

  return rows.map(mapCaptureRecord)
}

export async function listAllChecklistItems() {
  const database = getDatabase()
  const rows = database
    .prepare(`
      SELECT *
      FROM checklist_items
      ORDER BY created_at ASC
    `)
    .all() as Array<Record<string, unknown>>

  database.close()

  return rows.map(mapChecklistItem)
}
