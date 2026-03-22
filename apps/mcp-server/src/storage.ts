import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  type CapturedResponse,
  type ChecklistItem,
  type ChecklistPriority,
  type ChecklistStatus,
  createChecklistItem,
} from '@auto-checklist/core'

export interface CaptureInput {
  source: string
  summary: string
  rawResponse: string
  items: Array<{
    title: string
    details: string
    priority?: ChecklistPriority
    needsHumanAction?: boolean
  }>
}

interface ChecklistSnapshot {
  items: ChecklistItem[]
}

function getStorageRoot() {
  return process.env.AUTO_CHECKLIST_HOME ?? path.join(os.homedir(), '.auto-checklist')
}

function createResponseId() {
  return `response_${Date.now()}_${randomUUID().slice(0, 8)}`
}

async function ensureStorage() {
  const root = getStorageRoot()
  await fs.mkdir(path.join(root, 'responses'), { recursive: true })

  const checklistPath = path.join(root, 'checklist-items.json')

  try {
    await fs.access(checklistPath)
  } catch {
    await fs.writeFile(checklistPath, JSON.stringify({ items: [] }, null, 2))
  }

  return { root, checklistPath }
}

async function readSnapshot(checklistPath: string): Promise<ChecklistSnapshot> {
  const raw = await fs.readFile(checklistPath, 'utf8')
  return JSON.parse(raw) as ChecklistSnapshot
}

async function writeSnapshot(checklistPath: string, snapshot: ChecklistSnapshot) {
  await fs.writeFile(checklistPath, JSON.stringify(snapshot, null, 2))
}

export async function captureResponse(input: CaptureInput) {
  const { root, checklistPath } = await ensureStorage()
  const responseId = createResponseId()
  const createdAt = new Date().toISOString()

  const items = input.items.map((item) =>
    createChecklistItem({
      title: item.title,
      details: item.details,
      priority: item.priority ?? 'medium',
      responseId,
      source: input.source,
      status: 'open',
      needsHumanAction: item.needsHumanAction ?? true,
    }),
  )

  const response: CapturedResponse = {
    id: responseId,
    source: input.source,
    summary: input.summary,
    rawResponse: input.rawResponse,
    createdAt,
    items,
  }

  const responsePath = path.join(root, 'responses', `${responseId}.json`)
  await fs.writeFile(responsePath, JSON.stringify(response, null, 2))

  const snapshot = await readSnapshot(checklistPath)
  snapshot.items.unshift(...items)
  await writeSnapshot(checklistPath, snapshot)

  return {
    response,
    responsePath,
    checklistPath,
    openItems: snapshot.items.filter((item) => item.status === 'open').length,
  }
}

export async function listChecklistItems(status?: ChecklistStatus) {
  const { checklistPath } = await ensureStorage()
  const snapshot = await readSnapshot(checklistPath)

  if (!status) {
    return snapshot.items
  }

  return snapshot.items.filter((item) => item.status === status)
}

export async function getCapturedResponse(responseId: string) {
  const { root } = await ensureStorage()
  const responsePath = path.join(root, 'responses', `${responseId}.json`)
  const raw = await fs.readFile(responsePath, 'utf8')

  return JSON.parse(raw) as CapturedResponse
}

export async function updateChecklistItem(
  itemId: string,
  status: ChecklistStatus,
  resolutionNote?: string,
) {
  const { checklistPath } = await ensureStorage()
  const snapshot = await readSnapshot(checklistPath)
  const item = snapshot.items.find((entry) => entry.id === itemId)

  if (!item) {
    throw new Error(`Checklist item not found: ${itemId}`)
  }

  item.status = status
  item.updatedAt = new Date().toISOString()

  if (resolutionNote) {
    item.details = `${item.details}\n\nResolution note: ${resolutionNote}`
  }

  await writeSnapshot(checklistPath, snapshot)

  return item
}
