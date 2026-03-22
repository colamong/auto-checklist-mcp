import process from 'node:process'
import { captureHandoff } from '../packages/checklist-core/src/server.ts'

const realisticFixtures = [
  {
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: '사람 확인이 필요한 작업 1건과 후속 개선 1건이 남아 있다.',
    rawResponse: `1. 실제 운영 경로에서 AUTO_CHECKLIST_HOME 설정을 다시 확인해야 합니다.
2. 캡처 재검색 흐름은 로컬 사용 패턴을 기준으로 조금 더 다듬을 수 있습니다.`,
    conversationId: 'dogfood_conv_codex_001',
    agentSessionId: 'dogfood_session_codex_001',
    items: [
      {
        title: '실제 저장 경로 확인',
        details: '사용자가 현재 로컬 저장 루트를 직접 확인해야 한다.',
        kind: 'needs_human',
        priority: 'high',
      },
      {
        title: 'capture rediscovery UX 개선',
        details: '다음 단계에서 lookup 흐름을 더 부드럽게 다듬을 수 있다.',
        kind: 'follow_up',
        priority: 'medium',
      },
    ],
  },
  {
    source: 'claude-code',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: '운영 검토가 필요한 항목 2건이 있다.',
    rawResponse: `1. 백업 파일을 실제 운영 루틴에 넣을지 결정해야 합니다.
2. 로컬 리뷰 흐름에서 어느 시점에 done 처리할지 합의가 필요합니다.`,
    conversationId: 'dogfood_conv_claude_001',
    agentSessionId: 'dogfood_session_claude_001',
    items: [
      {
        title: '백업 루틴 채택 여부 결정',
        details: '운영자가 backup 명령을 정기적으로 쓸지 결정해야 한다.',
        kind: 'needs_human',
        priority: 'critical',
      },
      {
        title: 'triage done 기준 정리',
        details: '언제 item을 done으로 바꿀지 운영 기준을 확정한다.',
        kind: 'needs_human',
        priority: 'medium',
      },
    ],
  },
  {
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist-demo-alt',
    summary: '별도 workspace에서 확인할 로컬 검토 항목 1건이 남아 있다.',
    rawResponse: `1. 별도 workspace에서도 recent capture lookup이 기대대로 동작하는지 확인해야 합니다.`,
    conversationId: 'dogfood_conv_codex_002',
    agentSessionId: 'dogfood_session_codex_002',
    items: [
      {
        title: 'workspace 분리 확인',
        details: '두 번째 workspace의 capture가 필터에서 분리되는지 본다.',
        kind: 'needs_human',
        priority: 'high',
      },
    ],
  },
]

function printUsage() {
  console.error('Usage: pnpm dogfood[:handoffs] [seed|describe]')
}

async function seedFixtures() {
  const captures = []

  for (const fixture of realisticFixtures) {
    const result = await captureHandoff(fixture)
    captures.push({
      captureId: result.capture.id,
      source: result.capture.source,
      workspacePath: result.capture.workspacePath,
      itemCount: result.itemCount,
    })
  }

  console.log(
    JSON.stringify(
      {
        seeded: captures.length,
        storageRoot: process.env.AUTO_CHECKLIST_HOME ?? '~/.auto-checklist',
        captures,
      },
      null,
      2,
    ),
  )
}

function describeFixtures() {
  console.log(
    JSON.stringify(
      {
        fixtures: realisticFixtures.map((fixture, index) => ({
          index: index + 1,
          source: fixture.source,
          workspacePath: fixture.workspacePath,
          summary: fixture.summary,
          itemKinds: fixture.items.map((item) => item.kind),
        })),
      },
      null,
      2,
    ),
  )
}

async function main() {
  const command = process.argv[2] ?? 'seed'

  switch (command) {
    case 'seed':
      await seedFixtures()
      return
    case 'describe':
      describeFixtures()
      return
    default:
      printUsage()
      process.exitCode = 1
  }
}

await main()
