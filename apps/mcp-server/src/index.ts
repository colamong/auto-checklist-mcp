import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import {
  captureHandoff,
  ensureStorageReady,
  getCapture,
  listAttentionItems,
  listRecentCaptures,
  updateItemStatus,
} from './storage.js'

const server = new McpServer({
  name: 'auto-checklist',
  version: '0.1.0',
})

server.registerTool(
  'capture_handoff',
  {
    title: 'Capture handoff',
    description:
      'Store the full agent response, workspace metadata, and checklist items for later human review.',
    inputSchema: {
      source: z.string().min(1),
      workspacePath: z.string().min(1),
      summary: z.string().min(1),
      rawResponse: z.string().min(1),
      capturedAt: z.string().optional(),
      conversationId: z.string().optional(),
      agentSessionId: z.string().optional(),
      items: z
        .array(
          z.object({
            title: z.string().min(1),
            details: z.string().min(1),
            kind: z.enum(['needs_human', 'follow_up']),
            priority: z.enum(['low', 'medium', 'high', 'critical']),
          }),
        )
        .min(1),
    },
  },
  async (input) => {
    const result = await captureHandoff(input)

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              captureId: result.capture.id,
              databasePath: result.databasePath,
              itemCount: result.itemCount,
              openCount: result.openCount,
            },
            null,
            2,
          ),
        },
      ],
    }
  },
)

server.registerTool(
  'list_recent_captures',
  {
    title: 'List recent captures',
    description:
      'Read recent captures or search existing captures without already knowing a capture ID.',
    inputSchema: {
      workspacePath: z.string().optional(),
      source: z.string().optional(),
      searchQuery: z.string().optional(),
      sort: z.enum(['captured_at_desc', 'captured_at_asc']).optional(),
      limit: z.number().int().positive().max(100).optional(),
    },
  },
  async (input) => {
    const captures = await listRecentCaptures(input)

    return {
      content: [{ type: 'text', text: JSON.stringify(captures, null, 2) }],
    }
  },
)

server.registerTool(
  'list_attention_items',
  {
    title: 'List attention items',
    description:
      'Read locally stored checklist items that still need human attention.',
    inputSchema: {
      workspacePath: z.string().optional(),
      source: z.string().optional(),
      limit: z.number().int().positive().max(100).optional(),
    },
  },
  async (input) => {
    const items = await listAttentionItems(input)

    return {
      content: [{ type: 'text', text: JSON.stringify(items, null, 2) }],
    }
  },
)

server.registerTool(
  'update_item_status',
  {
    title: 'Update item status',
    description: 'Change checklist item status or save a human triage note.',
    inputSchema: {
      itemId: z.string().min(1),
      status: z.enum(['open', 'in_progress', 'blocked', 'done', 'dismissed']),
      userNote: z.string().optional(),
    },
  },
  async ({ itemId, status, userNote }) => {
    const item = await updateItemStatus({ itemId, status, userNote })

    return {
      content: [{ type: 'text', text: JSON.stringify(item, null, 2) }],
    }
  },
)

server.registerTool(
  'get_capture',
  {
    title: 'Get capture',
    description: 'Read the full stored capture by capture ID.',
    inputSchema: {
      captureId: z.string().min(1),
    },
  },
  async ({ captureId }) => {
    const response = await getCapture(captureId)

    return {
      content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
    }
  },
)

server.registerResource(
  'recent-captures',
  'checklist://captures/recent',
  {
    title: 'Recent captures',
    description: 'Recent stored captures for rediscovery without a remembered capture ID.',
    mimeType: 'application/json',
  },
  async () => ({
    contents: [
      {
        uri: 'checklist://captures/recent',
        mimeType: 'application/json',
        text: JSON.stringify(await listRecentCaptures({ limit: 25 }), null, 2),
      },
    ],
  }),
)

server.registerResource(
  'attention-items',
  'checklist://attention',
  {
    title: 'Attention items',
    description: 'Current human-attention checklist items stored locally.',
    mimeType: 'application/json',
  },
  async () => ({
    contents: [
      {
        uri: 'checklist://attention',
        mimeType: 'application/json',
        text: JSON.stringify(await listAttentionItems(), null, 2),
      },
    ],
  }),
)

await ensureStorageReady()
const transport = new StdioServerTransport()
await server.connect(transport)
