export interface Feedback {
  tone: 'success' | 'error'
  message: string
}

interface FeedbackMessageProps {
  feedback: Feedback | null
}

export function FeedbackMessage({ feedback }: FeedbackMessageProps) {
  if (!feedback) return null

  return (
    <div
      role={feedback.tone === 'error' ? 'alert' : 'status'}
      className={`feedback feedback--${feedback.tone}`}
    >
      {feedback.message}
    </div>
  )
}
