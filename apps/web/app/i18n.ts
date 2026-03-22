export type AppLocale = 'en' | 'ko' | 'ja' | 'zh-CN' | 'de' | 'fr'

type Dictionary = {
  pageTitle: string
  pageLead: string
  statsOpen: string
  statsNeedsHuman: string
  statsCaptures: string
  search: string
  status: string
  filters: string
  apply: string
  clearFilters: string
  workspace: string
  source: string
  attentionOrder: string
  recentCaptureOrder: string
  queueEyebrow: string
  queueTitle: string
  recentEyebrow: string
  recentTitle: string
  previewItems: string
  noLiveItems: string
  noMatchingItems: string
  previewHelp: string
  noCaptures: string
  noCapturesHelp: string
  capturedResponse: string
  traceMetadata: string
  traceHelp: string
  traceConversationHelp: string
  traceSessionHelp: string
  rawResponse: string
  immutableRecord: string
  userNote: string
  userNotePlaceholder: string
  saveTriage: string
  selectedPreview: string
  decisionContext: string
  previewOnly: string
  sampleDetailBody: string
  sampleItemTitle: string
  sampleItemDetails: string
  sampleNote: string
  queueOrder: string
  theme: string
  settings: string
  resetPreferences: string
  accent: string
  fontSize: string
  language: string
  light: string
  dark: string
  system: string
  small: string
  medium: string
  large: string
  amber: string
  blue: string
  mint: string
  conversation: string
  agentSession: string
  done: string
  inProgress: string
  blocked: string
  dismiss: string
  samplePreview: string
}

const dictionaries: Record<AppLocale, Dictionary> = {
  en: {
    pageTitle: 'Review what still needs you.',
    pageLead:
      'Keep agent handoffs, human follow-ups, and review notes in one local queue.',
    statsOpen: 'Open',
    statsNeedsHuman: 'Needs human',
    statsCaptures: 'Captures',
    search: 'Search',
    status: 'Status',
    filters: 'Filters',
    apply: 'Apply',
    clearFilters: 'Clear filters',
    workspace: 'Workspace',
    source: 'Source',
    attentionOrder: 'Queue order',
    recentCaptureOrder: 'Recent capture order',
    queueEyebrow: 'Attention queue',
    queueTitle: 'Items that still need a human',
    recentEyebrow: 'Recent captures',
    recentTitle: 'Saved responses',
    previewItems: 'Preview items',
    noLiveItems: 'No live attention items yet.',
    noMatchingItems: 'No live items match the current filters.',
    previewHelp:
      'Showing three preview items so you can judge the queue layout before real handoffs exist.',
    noCaptures: 'No saved captures yet.',
    noCapturesHelp:
      'Run the local MCP server and save the first handoff to populate this section.',
    capturedResponse: 'Captured response',
    traceMetadata: 'Trace metadata',
    traceHelp: 'Trace the conversation and agent execution session.',
    traceConversationHelp:
      'Use this to find captures created in the same conversation flow.',
    traceSessionHelp:
      'Use this to map the capture back to a specific execution session or tool run.',
    rawResponse: 'Raw response',
    immutableRecord: 'Immutable record',
    userNote: 'User note',
    userNotePlaceholder: 'Add the decision or verification note from the human reviewer.',
    saveTriage: 'Save triage',
    selectedPreview: 'Selected preview',
    decisionContext: 'Decision context',
    previewOnly: 'Preview only',
    sampleDetailBody:
      'Use this sample to judge layout density before real captures exist. The selected detail should stay dominant, with triage controls and note entry visible without hunting through the page.',
    sampleItemTitle: 'Confirm the default storage path before daily usage',
    sampleItemDetails:
      'Double-check that operators understand where local SQLite data is stored and which env var overrides it.',
    sampleNote: 'Sample preview for layout review.',
    queueOrder: 'Queue order',
    theme: 'Theme',
    settings: 'Settings',
    resetPreferences: 'Reset preferences',
    accent: 'Accent',
    fontSize: 'Font size',
    language: 'Language',
    light: 'Light',
    dark: 'Dark',
    system: 'System',
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
    amber: 'Amber',
    blue: 'Blue',
    mint: 'Mint',
    conversation: 'Conversation',
    agentSession: 'Agent session',
    done: 'Done',
    inProgress: 'In progress',
    blocked: 'Blocked',
    dismiss: 'Dismiss',
    samplePreview: 'Sample preview',
  },
  ko: {
    pageTitle: '지금 사람 확인이 필요한 일만 본다.',
    pageLead: '에이전트 handoff, 사람 후속 작업, 검토 메모를 하나의 로컬 큐에 모읍니다.',
    statsOpen: 'Open',
    statsNeedsHuman: 'Needs human',
    statsCaptures: 'Captures',
    search: '검색',
    status: '상태',
    filters: '필터',
    apply: '적용',
    clearFilters: '필터 초기화',
    workspace: '워크스페이스',
    source: '소스',
    attentionOrder: '큐 정렬',
    recentCaptureOrder: '최근 답변 정렬',
    queueEyebrow: 'Attention queue',
    queueTitle: '사람 확인이 필요한 항목',
    recentEyebrow: 'Recent captures',
    recentTitle: '저장된 답변',
    previewItems: '미리보기 항목',
    noLiveItems: '아직 저장된 attention item이 없습니다.',
    noMatchingItems: '현재 필터에 맞는 live item이 없습니다.',
    previewHelp: '실제 handoff가 없어도 레이아웃을 판단할 수 있도록 3개의 preview item을 보여줍니다.',
    noCaptures: '아직 저장된 capture가 없습니다.',
    noCapturesHelp: '로컬 MCP 서버를 실행하고 첫 handoff를 저장하면 여기에 나타납니다.',
    capturedResponse: '저장된 답변',
    traceMetadata: '추적 메타데이터',
    traceHelp: '대화 흐름과 agent 실행 세션을 추적합니다.',
    traceConversationHelp: '같은 대화 흐름에서 생성된 capture를 다시 찾을 때 사용합니다.',
    traceSessionHelp: '특정 실행 세션이나 tool run과 대응시킬 때 사용합니다.',
    rawResponse: '원문 응답',
    immutableRecord: '수정 불가 기록',
    userNote: '사용자 메모',
    userNotePlaceholder: '사람이 직접 확인한 내용이나 결정 메모를 남깁니다.',
    saveTriage: '저장',
    selectedPreview: '선택 미리보기',
    decisionContext: '판단 맥락',
    previewOnly: '미리보기 전용',
    sampleDetailBody:
      '실제 capture가 없을 때도 밀도와 흐름을 볼 수 있는 샘플입니다. 선택된 detail이 항상 주인공처럼 보여야 합니다.',
    sampleItemTitle: '실사용 전 기본 저장 경로 확인',
    sampleItemDetails: '운영자가 로컬 SQLite 저장 위치와 env override를 이해하고 있는지 다시 확인합니다.',
    sampleNote: '레이아웃 검토용 샘플 미리보기입니다.',
    queueOrder: '큐 정렬',
    theme: '테마',
    settings: '설정',
    resetPreferences: '설정 초기화',
    accent: '강조색',
    fontSize: '글자 크기',
    language: '언어',
    light: '라이트',
    dark: '다크',
    system: '시스템',
    small: '작게',
    medium: '보통',
    large: '크게',
    amber: '앰버',
    blue: '블루',
    mint: '민트',
    conversation: '대화',
    agentSession: '에이전트 세션',
    done: '완료',
    inProgress: '진행 중',
    blocked: '막힘',
    dismiss: '제외',
    samplePreview: '샘플 미리보기',
  },
  ja: {
    pageTitle: 'まだ人の確認が必要なものを確認する。',
    pageLead: 'エージェントの handoff、人の後続作業、レビュー記録を 1 つのローカルキューにまとめます。',
    statsOpen: 'Open',
    statsNeedsHuman: 'Needs human',
    statsCaptures: 'Captures',
    search: '検索',
    status: '状態',
    filters: 'フィルター',
    apply: '適用',
    clearFilters: 'フィルターをクリア',
    workspace: 'ワークスペース',
    source: 'ソース',
    attentionOrder: 'キュー順',
    recentCaptureOrder: '最近の応答順',
    queueEyebrow: 'Attention queue',
    queueTitle: '人の確認が必要な項目',
    recentEyebrow: 'Recent captures',
    recentTitle: '保存された応答',
    previewItems: 'プレビュー項目',
    noLiveItems: 'まだ live attention item がありません。',
    noMatchingItems: '現在のフィルターに一致する live item がありません。',
    previewHelp: '実データがなくてもレイアウトを確認できるよう、3 件の preview item を表示します。',
    noCaptures: 'まだ保存された capture がありません。',
    noCapturesHelp: 'ローカル MCP サーバーを起動して最初の handoff を保存するとここに表示されます。',
    capturedResponse: '保存された応答',
    traceMetadata: 'トレースメタデータ',
    traceHelp: '会話の流れと agent 実行セッションを追跡します。',
    traceConversationHelp: '同じ会話フローで生成された capture を再検索するために使います。',
    traceSessionHelp: '特定の実行セッションや tool run と対応づけるために使います。',
    rawResponse: '生の応答',
    immutableRecord: '変更不可の記録',
    userNote: 'ユーザーノート',
    userNotePlaceholder: '人が確認した内容や判断メモを残します。',
    saveTriage: '保存',
    selectedPreview: '選択プレビュー',
    decisionContext: '判断コンテキスト',
    previewOnly: 'プレビューのみ',
    sampleDetailBody:
      '実際の capture がない場合でも密度と流れを確認するためのサンプルです。選択した detail が主役のまま見える必要があります。',
    sampleItemTitle: '本番利用前に既定の保存先を確認する',
    sampleItemDetails: '運用者がローカル SQLite の保存場所と env override を理解しているかを確認します。',
    sampleNote: 'レイアウト確認用のサンプルです。',
    queueOrder: 'キュー順',
    theme: 'テーマ',
    settings: '設定',
    resetPreferences: '設定をリセット',
    accent: 'アクセント',
    fontSize: '文字サイズ',
    language: '言語',
    light: 'ライト',
    dark: 'ダーク',
    system: 'システム',
    small: '小',
    medium: '中',
    large: '大',
    amber: 'アンバー',
    blue: 'ブルー',
    mint: 'ミント',
    conversation: '会話',
    agentSession: 'エージェントセッション',
    done: '完了',
    inProgress: '進行中',
    blocked: '保留',
    dismiss: '除外',
    samplePreview: 'サンプル表示',
  },
  'zh-CN': {
    pageTitle: '查看仍然需要你处理的事项。',
    pageLead: '把 agent handoff、人工后续事项和审阅备注集中到一个本地队列中。',
    statsOpen: 'Open',
    statsNeedsHuman: 'Needs human',
    statsCaptures: 'Captures',
    search: '搜索',
    status: '状态',
    filters: '筛选',
    apply: '应用',
    clearFilters: '清除筛选',
    workspace: '工作区',
    source: '来源',
    attentionOrder: '队列排序',
    recentCaptureOrder: '最近回答排序',
    queueEyebrow: 'Attention queue',
    queueTitle: '仍需人工确认的项目',
    recentEyebrow: 'Recent captures',
    recentTitle: '已保存回答',
    previewItems: '预览项目',
    noLiveItems: '还没有 live attention item。',
    noMatchingItems: '当前筛选条件下没有匹配的 live item。',
    previewHelp: '即使还没有真实 handoff，也显示 3 个 preview item 便于判断布局。',
    noCaptures: '还没有已保存的 capture。',
    noCapturesHelp: '启动本地 MCP 服务并保存第一个 handoff 后，这里就会出现内容。',
    capturedResponse: '已保存回答',
    traceMetadata: '追踪元数据',
    traceHelp: '用于追踪对话流和 agent 执行会话。',
    traceConversationHelp: '用于重新找到同一对话流中生成的 capture。',
    traceSessionHelp: '用于关联特定执行会话或 tool run。',
    rawResponse: '原始回答',
    immutableRecord: '不可变记录',
    userNote: '用户备注',
    userNotePlaceholder: '记录人工确认后的结论或备注。',
    saveTriage: '保存',
    selectedPreview: '已选预览',
    decisionContext: '决策上下文',
    previewOnly: '仅预览',
    sampleDetailBody:
      '这个样例用于在没有真实 capture 时判断布局密度和流程。被选中的 detail 需要始终保持主视角。',
    sampleItemTitle: '上线前确认默认存储路径',
    sampleItemDetails: '再次确认操作人员清楚本地 SQLite 存储位置以及 env override。',
    sampleNote: '用于布局评审的样例预览。',
    queueOrder: '队列排序',
    theme: '主题',
    settings: '设置',
    resetPreferences: '重置设置',
    accent: '强调色',
    fontSize: '字体大小',
    language: '语言',
    light: '浅色',
    dark: '深色',
    system: '系统',
    small: '小',
    medium: '中',
    large: '大',
    amber: '琥珀',
    blue: '蓝色',
    mint: '薄荷',
    conversation: '对话',
    agentSession: 'Agent 会话',
    done: '完成',
    inProgress: '进行中',
    blocked: '阻塞',
    dismiss: '忽略',
    samplePreview: '样例预览',
  },
  de: {
    pageTitle: 'Prüfe, was noch deine Entscheidung braucht.',
    pageLead: 'Halte Agent-Handoffs, menschliche Follow-ups und Review-Notizen in einer lokalen Queue zusammen.',
    statsOpen: 'Open',
    statsNeedsHuman: 'Needs human',
    statsCaptures: 'Captures',
    search: 'Suche',
    status: 'Status',
    filters: 'Filter',
    apply: 'Anwenden',
    clearFilters: 'Filter zurücksetzen',
    workspace: 'Workspace',
    source: 'Quelle',
    attentionOrder: 'Queue-Reihenfolge',
    recentCaptureOrder: 'Reihenfolge letzter Antworten',
    queueEyebrow: 'Attention queue',
    queueTitle: 'Elemente, die noch eine Person brauchen',
    recentEyebrow: 'Recent captures',
    recentTitle: 'Gespeicherte Antworten',
    previewItems: 'Vorschau-Elemente',
    noLiveItems: 'Noch keine live attention items.',
    noMatchingItems: 'Keine live items passen zu den aktuellen Filtern.',
    previewHelp:
      'Es werden sieben preview items angezeigt, damit das Layout schon vor echten Handoffs beurteilt werden kann.',
    noCaptures: 'Noch keine gespeicherten captures.',
    noCapturesHelp:
      'Starte den lokalen MCP-Server und speichere das erste Handoff, dann erscheint es hier.',
    capturedResponse: 'Gespeicherte Antwort',
    traceMetadata: 'Trace-Metadaten',
    traceHelp: 'Verfolge Gesprächsfluss und Agent-Sitzung.',
    traceConversationHelp:
      'Damit lassen sich captures aus demselben Gesprächsfluss wiederfinden.',
    traceSessionHelp:
      'Damit lässt sich ein capture einer bestimmten Ausführung oder einem Tool-Run zuordnen.',
    rawResponse: 'Rohantwort',
    immutableRecord: 'Unveränderlicher Eintrag',
    userNote: 'Benutzernotiz',
    userNotePlaceholder: 'Notiere die Entscheidung oder den Verifikationshinweis der Person.',
    saveTriage: 'Speichern',
    selectedPreview: 'Ausgewählte Vorschau',
    decisionContext: 'Entscheidungskontext',
    previewOnly: 'Nur Vorschau',
    sampleDetailBody:
      'Dieses Beispiel hilft, Dichte und Ablauf auch ohne echte captures zu beurteilen. Das ausgewählte Detail muss klar dominant bleiben.',
    sampleItemTitle: 'Standardpfad für die Speicherung vor täglicher Nutzung prüfen',
    sampleItemDetails: 'Prüfe, ob klar ist, wo lokale SQLite-Daten liegen und welche env var sie überschreibt.',
    sampleNote: 'Beispielvorschau für das Layout-Review.',
    queueOrder: 'Queue-Reihenfolge',
    theme: 'Theme',
    settings: 'Einstellungen',
    resetPreferences: 'Einstellungen zurücksetzen',
    accent: 'Akzent',
    fontSize: 'Schriftgröße',
    language: 'Sprache',
    light: 'Hell',
    dark: 'Dunkel',
    system: 'System',
    small: 'Klein',
    medium: 'Mittel',
    large: 'Groß',
    amber: 'Amber',
    blue: 'Blau',
    mint: 'Mint',
    conversation: 'Konversation',
    agentSession: 'Agent-Sitzung',
    done: 'Erledigt',
    inProgress: 'In Arbeit',
    blocked: 'Blockiert',
    dismiss: 'Verwerfen',
    samplePreview: 'Beispielvorschau',
  },
  fr: {
    pageTitle: "Vérifiez ce qui a encore besoin de vous.",
    pageLead:
      "Gardez les handoffs d'agent, les suivis humains et les notes de revue dans une seule file locale.",
    statsOpen: 'Open',
    statsNeedsHuman: 'Needs human',
    statsCaptures: 'Captures',
    search: 'Recherche',
    status: 'Statut',
    filters: 'Filtres',
    apply: 'Appliquer',
    clearFilters: 'Effacer les filtres',
    workspace: 'Workspace',
    source: 'Source',
    attentionOrder: "Ordre de la file",
    recentCaptureOrder: 'Ordre des réponses récentes',
    queueEyebrow: 'Attention queue',
    queueTitle: 'Éléments qui demandent encore une personne',
    recentEyebrow: 'Recent captures',
    recentTitle: 'Réponses enregistrées',
    previewItems: 'Éléments de prévisualisation',
    noLiveItems: "Aucun live attention item pour l'instant.",
    noMatchingItems: "Aucun live item ne correspond aux filtres actuels.",
    previewHelp:
      "Sept preview items sont affichés pour juger la mise en page avant l'arrivée de vrais handoffs.",
    noCaptures: "Aucun capture enregistré pour l'instant.",
    noCapturesHelp:
      'Lancez le serveur MCP local et enregistrez le premier handoff pour remplir cette section.',
    capturedResponse: 'Réponse enregistrée',
    traceMetadata: 'Métadonnées de trace',
    traceHelp: "Suivez le flux de conversation et la session d'exécution de l'agent.",
    traceConversationHelp:
      "Permet de retrouver les captures produits dans le même flux de conversation.",
    traceSessionHelp:
      "Permet d'associer un capture à une session d'exécution ou un tool run précis.",
    rawResponse: 'Réponse brute',
    immutableRecord: 'Enregistrement immuable',
    userNote: 'Note utilisateur',
    userNotePlaceholder:
      "Ajoutez la décision ou la note de vérification laissée par la personne.",
    saveTriage: 'Enregistrer',
    selectedPreview: 'Prévisualisation sélectionnée',
    decisionContext: 'Contexte de décision',
    previewOnly: 'Prévisualisation uniquement',
    sampleDetailBody:
      "Cet exemple permet d'évaluer la densité et le flux même sans vrais captures. Le détail sélectionné doit rester dominant.",
    sampleItemTitle: 'Confirmer le chemin de stockage par défaut avant usage quotidien',
    sampleItemDetails:
      "Vérifiez que l'opérateur comprend où les données SQLite locales sont stockées et quelle variable d'environnement les remplace.",
    sampleNote: 'Prévisualisation exemple pour la revue de mise en page.',
    queueOrder: 'Ordre de la file',
    theme: 'Thème',
    settings: 'Réglages',
    resetPreferences: 'Réinitialiser les préférences',
    accent: 'Accent',
    fontSize: 'Taille du texte',
    language: 'Langue',
    light: 'Clair',
    dark: 'Sombre',
    system: 'Système',
    small: 'Petit',
    medium: 'Moyen',
    large: 'Grand',
    amber: 'Ambre',
    blue: 'Bleu',
    mint: 'Menthe',
    conversation: 'Conversation',
    agentSession: "Session d'agent",
    done: 'Terminé',
    inProgress: 'En cours',
    blocked: 'Bloqué',
    dismiss: 'Ignorer',
    samplePreview: 'Aperçu exemple',
  },
}

export function getLocaleFromValue(value?: string | null): AppLocale | null {
  if (!value) {
    return null
  }

  const normalized = value.trim().toLowerCase()

  if (normalized.startsWith('ko')) return 'ko'
  if (normalized.startsWith('ja')) return 'ja'
  if (normalized.startsWith('zh')) return 'zh-CN'
  if (normalized.startsWith('de')) return 'de'
  if (normalized.startsWith('fr')) return 'fr'
  if (normalized.startsWith('en')) return 'en'

  return null
}

export function getPreferredLocale(
  cookieLocale?: string | null,
  acceptLanguage?: string | null,
): AppLocale {
  const direct = getLocaleFromValue(cookieLocale)
  if (direct) {
    return direct
  }

  if (acceptLanguage) {
    for (const part of acceptLanguage.split(',')) {
      const locale = getLocaleFromValue(part)
      if (locale) {
        return locale
      }
    }
  }

  return 'en'
}

export function getDictionary(locale: AppLocale) {
  return dictionaries[locale]
}

export function toDateLocale(locale: AppLocale) {
  switch (locale) {
    case 'ko':
      return 'ko-KR'
    case 'ja':
      return 'ja-JP'
    case 'zh-CN':
      return 'zh-CN'
    case 'de':
      return 'de-DE'
    case 'fr':
      return 'fr-FR'
    default:
      return 'en-US'
  }
}
