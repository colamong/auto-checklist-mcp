import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { captureResponse, listChecklistItems, updateChecklistItem } from './storage.js'

test('capture and update checklist items in local storage', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'auto-checklist-'))
  process.env.AUTO_CHECKLIST_HOME = tempRoot

  const capture = await captureResponse({
    source: 'codex',
    summary: 'summary',
    rawResponse: 'full text',
    items: [{ title: 'Verify env', details: 'Check the storage path' }],
  })

  assert.equal(capture.response.items.length, 1)

  const openItems = await listChecklistItems('open')
  assert.equal(openItems.length, 1)

  const updated = await updateChecklistItem(openItems[0].id, 'done', 'completed manually')
  assert.equal(updated.status, 'done')
  assert.equal(openItems[0].responseId, capture.response.id)

  const checklistPath = path.join(tempRoot, 'checklist-items.json')
  const snapshot = JSON.parse(await fs.readFile(checklistPath, 'utf8')) as {
    items: Array<{ status: string }>
  }

  assert.equal(snapshot.items[0].status, 'done')
})
