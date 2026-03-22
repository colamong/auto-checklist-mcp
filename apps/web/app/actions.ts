'use server'

import { type ChecklistStatus } from '@auto-checklist/core'
import { updateItemStatus } from '@auto-checklist/core/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const allowedStatuses: ChecklistStatus[] = [
  'open',
  'in_progress',
  'blocked',
  'done',
  'dismissed',
]

export async function updateItemAction(formData: FormData) {
  const itemId = formData.get('itemId')
  const captureId = formData.get('captureId')
  const workspacePath = formData.get('workspacePath')
  const source = formData.get('source')
  const statusFilter = formData.get('statusFilter')
  const query = formData.get('query')
  const attentionSort = formData.get('attentionSort')
  const captureSort = formData.get('captureSort')
  const status = formData.get('status')
  const quickStatus = formData.get('quickStatus')
  const userNote = formData.get('userNote')
  const resolvedStatus = quickStatus ?? status

  if (typeof itemId !== 'string' || itemId.length === 0) {
    throw new Error('Missing itemId')
  }

  if (typeof captureId !== 'string' || captureId.length === 0) {
    throw new Error('Missing captureId')
  }

  if (
    typeof resolvedStatus !== 'string' ||
    !allowedStatuses.includes(resolvedStatus as ChecklistStatus)
  ) {
    throw new Error('Invalid status')
  }

  await updateItemStatus({
    itemId,
    status: resolvedStatus as ChecklistStatus,
    userNote: typeof userNote === 'string' ? userNote : undefined,
  })

  const nextUrl = new URLSearchParams()
  nextUrl.set('captureId', captureId)

  if (typeof workspacePath === 'string' && workspacePath.length > 0) {
    nextUrl.set('workspacePath', workspacePath)
  }

  if (typeof source === 'string' && source.length > 0) {
    nextUrl.set('source', source)
  }

  if (typeof statusFilter === 'string' && statusFilter.length > 0) {
    nextUrl.set('status', statusFilter)
  }

  if (typeof query === 'string' && query.length > 0) {
    nextUrl.set('query', query)
  }

  if (typeof attentionSort === 'string' && attentionSort.length > 0) {
    nextUrl.set('attentionSort', attentionSort)
  }

  if (typeof captureSort === 'string' && captureSort.length > 0) {
    nextUrl.set('captureSort', captureSort)
  }

  revalidatePath('/')
  redirect(`/?${nextUrl.toString()}`)
}
