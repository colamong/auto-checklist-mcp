import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {
  captureHandoff,
  createDatabaseBackup,
  exportDataSnapshot,
  getCapture,
  getStorageInfo,
  listAttentionItems,
  listRecentCaptures,
  updateItemStatus,
} from './storage.js'

test('capture handoff persists SQLite records and keeps raw response immutable', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'auto-checklist-'))
  process.env.AUTO_CHECKLIST_HOME = tempRoot

  const capture = await captureHandoff({
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: 'summary',
    rawResponse: 'full text',
    items: [
      {
        title: 'Verify env',
        details: 'Check the storage path',
        kind: 'needs_human',
        priority: 'high',
      },
      {
        title: 'Refine dashboard copy',
        details: 'Later improvement',
        kind: 'follow_up',
        priority: 'medium',
      },
    ],
  })

  assert.equal(capture.capture.items.length, 2)

  const openItems = await listAttentionItems()
  assert.equal(openItems.length, 1)
  assert.equal(openItems[0].captureId, capture.capture.id)

  const updated = await updateItemStatus({
    itemId: openItems[0].id,
    status: 'done',
    userNote: 'completed manually',
  })
  assert.equal(updated.status, 'done')
  assert.equal(updated.userNote, 'completed manually')

  const storedCapture = await getCapture(capture.capture.id)
  assert.equal(storedCapture.rawResponse, 'full text')
  assert.equal(storedCapture.items.length, 2)
  assert.equal(storedCapture.conversationId, undefined)
  assert.equal(storedCapture.agentSessionId, undefined)
  assert.equal(storedCapture.items.find((item) => item.id === updated.id)?.status, 'done')

  await fs.access(path.join(tempRoot, 'auto-checklist.db'))
})

test('capture metadata is persisted and searchable for operator trace lookup', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'auto-checklist-'))
  process.env.AUTO_CHECKLIST_HOME = tempRoot

  const result = await captureHandoff({
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: 'metadata trace sample',
    rawResponse: 'full text',
    conversationId: 'conv_task_009',
    agentSessionId: 'session_task_009',
    items: [
      {
        title: 'Verify trace metadata',
        details: 'Search should find this capture by conversation and session',
        kind: 'needs_human',
        priority: 'high',
      },
    ],
  })

  const storedCapture = await getCapture(result.capture.id)
  assert.equal(storedCapture.conversationId, 'conv_task_009')
  assert.equal(storedCapture.agentSessionId, 'session_task_009')

  const byConversation = await listRecentCaptures({ searchQuery: 'conv_task_009' })
  assert.equal(byConversation.some((capture) => capture.id === result.capture.id), true)

  const bySession = await listAttentionItems({ searchQuery: 'session_task_009' })
  assert.equal(bySession.some((item) => item.captureId === result.capture.id), true)
})

test('blank trace metadata is normalized away', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'auto-checklist-'))
  process.env.AUTO_CHECKLIST_HOME = tempRoot

  const result = await captureHandoff({
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: 'blank metadata sample',
    rawResponse: 'full text',
    conversationId: '   ',
    agentSessionId: '',
    items: [
      {
        title: 'Ignore blank trace metadata',
        details: 'Whitespace-only metadata should not be treated as meaningful trace info',
        kind: 'needs_human',
        priority: 'medium',
      },
    ],
  })

  const storedCapture = await getCapture(result.capture.id)
  assert.equal(storedCapture.conversationId, undefined)
  assert.equal(storedCapture.agentSessionId, undefined)
})

test('attention list respects workspace filtering', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'auto-checklist-'))
  process.env.AUTO_CHECKLIST_HOME = tempRoot

  await captureHandoff({
    source: 'codex',
    workspacePath: '/workspace/a',
    summary: 'first',
    rawResponse: 'response a',
    items: [
      {
        title: 'Review migration',
        details: 'Human verification required',
        kind: 'needs_human',
        priority: 'critical',
      },
    ],
  })

  await captureHandoff({
    source: 'claude-code',
    workspacePath: '/workspace/b',
    summary: 'second',
    rawResponse: 'response b',
    items: [
      {
        title: 'Future refactor',
        details: 'Can wait',
        kind: 'follow_up',
        priority: 'low',
      },
    ],
  })

  const filtered = await listAttentionItems({ workspacePath: '/workspace/a' })
  assert.equal(filtered.length, 1)
  assert.equal(filtered[0].workspacePath, '/workspace/a')
})

test('storage info backup and export use AUTO_CHECKLIST_HOME paths', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'auto-checklist-'))
  process.env.AUTO_CHECKLIST_HOME = tempRoot

  await captureHandoff({
    source: 'codex',
    workspacePath: '/workspace/a',
    summary: 'backup candidate',
    rawResponse: 'response',
    items: [
      {
        title: 'Keep history',
        details: 'Need a local backup path',
        kind: 'needs_human',
        priority: 'high',
      },
    ],
  })

  const info = getStorageInfo()
  assert.equal(info.root, tempRoot)
  assert.equal(info.databasePath, path.join(tempRoot, 'auto-checklist.db'))
  assert.equal(info.backupDirectory, path.join(tempRoot, 'backups'))
  assert.equal(info.exportDirectory, path.join(tempRoot, 'exports'))

  const backupResult = await createDatabaseBackup()
  await fs.access(backupResult.backupPath)
  assert.equal(backupResult.root, tempRoot)

  const exportResult = await exportDataSnapshot()
  await fs.access(exportResult.exportPath)
  const exported = JSON.parse(await fs.readFile(exportResult.exportPath, 'utf8')) as {
    kind: string
    schemaVersion: number
    counts: { captures: number; items: number }
    captures: Array<{
      id: string
      workspacePath: string
      items: Array<{
        captureId: string
        kind: string
        priority: string
        userNote: string | null
      }>
    }>
    storageRoot?: string
    databasePath?: string
    checklistItems?: unknown
  }
  assert.equal(exported.kind, 'auto-checklist.export')
  assert.equal(exported.schemaVersion, 1)
  assert.equal(exported.counts.captures, 1)
  assert.equal(exported.counts.items, 1)
  assert.equal(exported.storageRoot, undefined)
  assert.equal(exported.databasePath, undefined)
  assert.equal(exported.checklistItems, undefined)
  assert.equal(exported.captures[0]?.workspacePath, '/workspace/a')
  assert.equal(exported.captures[0]?.items.length, 1)
  assert.equal(exported.captures[0]?.items[0]?.captureId, exported.captures[0]?.id)
  assert.equal(exported.captures[0]?.items[0]?.kind, 'needs_human')
  assert.equal(exported.captures[0]?.items[0]?.priority, 'high')
  assert.equal(exported.captures[0]?.items[0]?.userNote, null)
})
