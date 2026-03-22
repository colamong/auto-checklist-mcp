import { sampleCapturedResponse, summarizeChecklist } from '@auto-checklist/core'

export default function HomePage() {
  const summary = summarizeChecklist(sampleCapturedResponse.items)

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Local MCP checklist</p>
        <h1>에이전트가 남긴 일들을 놓치지 않게 만드는 로컬 허브</h1>
        <p className="lead">
          전체 답변 원문, 상황 요약, 사람 확인이 필요한 후속 작업을 함께 저장하는 구조를 기본으로
          잡는다.
        </p>
      </section>

      <section className="summary-strip">
        <article className="summary-card">
          <span>Open items</span>
          <strong>{summary.open}</strong>
        </article>
        <article className="summary-card">
          <span>Needs review</span>
          <strong>{summary.needsHuman}</strong>
        </article>
        <article className="summary-card">
          <span>Last capture</span>
          <strong>{sampleCapturedResponse.source}</strong>
        </article>
      </section>

      <section className="note-grid">
        {sampleCapturedResponse.items.map((item) => (
          <article className={`note priority-${item.priority}`} key={item.id}>
            <div className="note-top">
              <span className="priority">{item.priority}</span>
              <span className="status">{item.status}</span>
            </div>
            <h2>{item.title}</h2>
            <p>{item.details}</p>
            <footer>
              <span>{item.source}</span>
              <span>{item.needsHumanAction ? 'human required' : 'optional'}</span>
            </footer>
          </article>
        ))}
      </section>

      <section className="response-card">
        <div>
          <p className="eyebrow">Captured summary</p>
          <h2>{sampleCapturedResponse.summary}</h2>
        </div>
        <pre>{sampleCapturedResponse.rawResponse}</pre>
      </section>
    </main>
  )
}
