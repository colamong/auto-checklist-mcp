import process from 'node:process'
import { captureHandoff, updateItemStatus } from '../packages/checklist-core/src/server.ts'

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
    rawResponse:
      '1. 별도 workspace에서도 recent capture lookup이 기대대로 동작하는지 확인해야 합니다.',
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

const briefingStateFixtures = [
  {
    source: 'codex',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: '개발은 진행 중이지만 사람 결정 1건과 명시적 blocker 1건이 남아 있다.',
    rawResponse: `1. 외부 서비스 접근 권한이 아직 없어서 다음 검증 단계로 못 넘어갑니다.
2. 운영자가 테스트 계정 범위를 확정해야 합니다.`,
    conversationId: 'dogfood_conv_briefing_001',
    agentSessionId: 'dogfood_session_briefing_001',
    items: [
      {
        title: '테스트 계정 범위 확정',
        details: '운영자가 어떤 계정 권한을 테스트에 포함할지 결정해야 한다.',
        kind: 'needs_human',
        priority: 'high',
      },
      {
        title: '외부 API 접근 권한 대기',
        details: '필수 API 자격 증명이 아직 없어 다음 검증 단계가 막혀 있다.',
        kind: 'needs_human',
        priority: 'critical',
      },
    ],
    itemUpdates: [
      {
        title: '외부 API 접근 권한 대기',
        status: 'blocked',
        userNote: 'seeded blocked state for briefing validation',
      },
    ],
  },
  {
    source: 'claude-code',
    workspacePath: '/Users/minseok/git/auto-checklist',
    summary: '리뷰 전에 사람이 확인할 설명 문구와 QA 범위를 정리해야 한다.',
    rawResponse: `1. 시연 전에 설명 문구를 더 줄여야 합니다.
2. 어떤 플로우까지 QA할지 운영 기준이 필요합니다.`,
    conversationId: 'dogfood_conv_briefing_002',
    agentSessionId: 'dogfood_session_briefing_002',
    items: [
      {
        title: '시연 문구 한 줄로 정리',
        details: '비개발자가 이해할 수 있는 소개 문구를 사람이 최종 확인해야 한다.',
        kind: 'needs_human',
        priority: 'medium',
      },
      {
        title: 'QA 범위 합의',
        details: '이번 시연에서 어디까지 검증할지 운영 기준을 정해야 한다.',
        kind: 'needs_human',
        priority: 'medium',
      },
    ],
  },
]

function printUsage() {
  console.error('Usage: pnpm dogfood[:handoffs] [seed|seed-briefing|describe]')
}

async function seedFixtures(fixtures = realisticFixtures) {
  const captures = []

  for (const fixture of fixtures) {
    const result = await captureHandoff(fixture)

    if (fixture.itemUpdates) {
      for (const update of fixture.itemUpdates) {
        const matchedItem = result.capture.items.find((item) => item.title === update.title)

        if (!matchedItem) {
          throw new Error(`Seed item not found for update: ${update.title}`)
        }

        await updateItemStatus({
          itemId: matchedItem.id,
          status: update.status,
          userNote: update.userNote,
        })
      }
    }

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
    case 'seed-briefing':
      await seedFixtures(briefingStateFixtures)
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
