import type { MockLlmAdapter } from './mockLlmAdapter'
import type { AvailabilityResult } from './explainAvailability'

export interface ExplanationInput {
  roomLabel: string
  result: AvailabilityResult
  adapter: MockLlmAdapter
}

export interface ExplanationOutput {
  explanation: string
  source: 'ai' | 'fallback'
  isAvailable: boolean
}

const MAX_ROOM_LABEL_LENGTH = 120
const MAX_SENTENCES = 2

export function getExplanation(input: ExplanationInput): ExplanationOutput {
  const { roomLabel, result, adapter } = input

  if (!isNonEmptyString(roomLabel) || roomLabel.length > MAX_ROOM_LABEL_LENGTH) {
    return fallback(result)
  }

  let raw: string
  try {
    raw = adapter.generate({ roomLabel, isAvailable: result.isAvailable, reasonCode: result.reasonCode })
  } catch {
    return fallback(result)
  }

  if (!isNonEmptyString(raw)) {
    return fallback(result)
  }

  if (contradictsAvailability(raw, result.isAvailable)) {
    return fallback(result)
  }

  const trimmed = trimToSentences(raw, MAX_SENTENCES)
  if (!isNonEmptyString(trimmed)) {
    return fallback(result)
  }

  return { explanation: trimmed, source: 'ai', isAvailable: result.isAvailable }
}

function fallback(result: AvailabilityResult): ExplanationOutput {
  return { explanation: fallbackText(result), source: 'fallback', isAvailable: result.isAvailable }
}

function fallbackText(result: AvailabilityResult): string {
  if (result.isAvailable) {
    return 'This time slot is free and follows all booking rules. You can book it now.'
  }
  switch (result.reasonCode) {
    case 'room_blocked':
      return 'This room is blocked and cannot be booked. Please choose a different room.'
    case 'invalid_date':
      return 'The selected date is not valid. Please choose a valid date.'
    case 'invalid_start_time':
      return 'The selected start time is not valid. Please choose a valid time.'
    case 'invalid_duration':
      return 'The selected duration is not valid. Please choose a valid duration.'
    case 'duration_exceeds_max':
      return 'The booking exceeds the maximum duration of 120 minutes. Please choose a shorter duration.'
    case 'outside_opening_hours':
      return 'The booking falls outside opening hours (08:00 to 22:00). Please choose a time within those hours.'
    case 'start_time_passed':
      return 'The selected start time has already passed. Please choose a future time.'
    case 'overlap':
      return 'The selected time overlaps an existing booking in this room. Please choose a different start time or duration.'
    default:
      return 'This room is not available for the selected time. Please try a different time or room.'
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

const POSITIVE_PHRASES = [
  /\bis free\b/i,
  /\bis available\b/i,
  /\bready to book\b/i,
  /\bproceed to book\b/i,
  /\byou can book\b/i,
  /\bcan be booked\b/i,
]

const NEGATIVE_PHRASES = [
  /\bis blocked\b/i,
  /\bnot available\b/i,
  /\bis unavailable\b/i,
  /\boverlaps?\b/i,
  /\balready passed\b/i,
  /\boutside opening hours\b/i,
  /\bexceeds?\b/i,
  /\bis not valid\b/i,
  /\bcannot be booked\b/i,
]

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(text))
}

function contradictsAvailability(text: string, isAvailable: boolean): boolean {
  const hasPositive = matchesAny(text, POSITIVE_PHRASES)
  const hasNegative = matchesAny(text, NEGATIVE_PHRASES)
  if (isAvailable) {
    return hasNegative && !hasPositive
  }
  return hasPositive && !hasNegative
}

function trimToSentences(text: string, maxSentences: number): string {
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0)
  return sentences.slice(0, maxSentences).join(' ').trim()
}
