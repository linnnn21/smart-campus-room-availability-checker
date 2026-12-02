import type { ExplanationOutput } from '../domain/explanationService'

interface ExplanationPanelProps {
  output: ExplanationOutput | null
  onToggle: () => void
  enabled: boolean
}

export function ExplanationPanel({ output, onToggle, enabled }: ExplanationPanelProps) {
  return (
    <section className="card explanation-panel" aria-labelledby="explanation-title">
      <div className="explanation-header">
        <p className="eyebrow">Optional AI helper</p>
        <button type="button" className="btn-secondary" onClick={onToggle} aria-pressed={enabled}>
          {enabled ? 'Hide explanation' : 'Explain availability'}
        </button>
      </div>

      {enabled && output && (
        <div className="explanation-body">
          <p id="explanation-title" className="explanation-label">
            AI explanation (informational only — not a booking confirmation)
          </p>
          <p className="explanation-text">{output.explanation}</p>
          <p className="explanation-source">
            Source: {output.source === 'ai' ? 'AI-generated' : 'Rule-based fallback'}
            {' · '}
            Status: {output.isAvailable ? 'Available' : 'Not available'}
          </p>
        </div>
      )}

      {enabled && !output && (
        <p className="muted">Fill the booking form and select a room to see an explanation.</p>
      )}
    </section>
  )
}
