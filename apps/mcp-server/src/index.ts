import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import {
  captureResponse,
  getCapturedResponse,
  listChecklistItems,
  updateChecklistItem,
} from './storage.js'

const server = new McpServer({
  name: 'auto-checklist',
  version: '0.1.0',
})

server.registerTool(
  'capture_agent_handoff',
  {
    title: 'Capture agent handoff',
    description:
      'Store the full agent response, a short summary, and checklist items that require later human review or follow-up.',
    inputSchema: {
      source: z.string().min(1),
      summary: z.string().min(1),
      rawResponse: z.string().min(1),
      items: z
        .array(
          z.object({
            title: z.string().min(1),
            details: z.string().min(1),
            priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
            needsHumanAction: z.boolean().optional(),
          }),
        )
        .min(1),
    },
  },
  async (input) => {
    const result = await captureResponse(input)

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              responseId: result.response.id,
              storedAt: result.responsePath,
              checklistPath: result.checklistPath,
              openItems: result.openItems,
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
  'list_checklist_items',
  {
    title: 'List checklist items',
    description: 'Read locally stored checklist items. Default is all items.',
    inputSchema: {
      status: z.enum(['open', 'in_progress', 'blocked', 'done', 'dismissed']).optional(),
    },
  },
  async ({ status }) => {
    const items = await listChecklistItems(status)

    return {
      content: [{ type: 'text', text: JSON.stringify(items, null, 2) }],
    }
  },
)

server.registerTool(
  'update_checklist_item',
  {
    title: 'Update checklist item',
    description: 'Change checklist item status after a human or agent resolves it.',
    inputSchema: {
      itemId: z.string().min(1),
      status: z.enum(['open', 'in_progress', 'blocked', 'done', 'dismissed']),
      resolutionNote: z.string().optional(),
    },
  },
  async ({ itemId, resolutionNote, status }) => {
    const item = await updateChecklistItem(itemId, status, resolutionNote)

    return {
      content: [{ type: 'text', text: JSON.stringify(item, null, 2) }],
    }
  },
)

server.registerTool(
  'get_captured_response',
  {
    title: 'Get captured response',
    description: 'Read the full stored response by response ID.',
    inputSchema: {
      responseId: z.string().min(1),
    },
  },
  async ({ responseId }) => {
    const response = await getCapturedResponse(responseId)

    return {
      content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
    }
  },
)

server.registerResource(
  'open-checklist',
  'checklist://open',
  {
    title: 'Open checklist items',
    description: 'Current open human follow-up items stored locally.',
    mimeType: 'application/json',
  },
  async () => ({
    contents: [
      {
        uri: 'checklist://open',
        mimeType: 'application/json',
        text: JSON.stringify(await listChecklistItems('open'), null, 2),
      },
    ],
  }),
)

const transport = new StdioServerTransport()
await server.connect(transport)
