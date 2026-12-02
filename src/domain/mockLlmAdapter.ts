import type { ReasonCode } from './explainAvailability'

export interface AdapterInput {
  roomLabel: string
  isAvailable: boolean
  reasonCode: ReasonCode
}

export type AdapterMode = 'ok' | 'empty' | 'error' | 'timeout' | 'contradict' | 'too_long'

export interface MockLlmAdapter {
  generate(input: AdapterInput): string
  mode: AdapterMode
}

export function createMockLlmAdapter(mode: AdapterMode = 'ok'): MockLlmAdapter {
  return { mode, generate: (input) => generateText(input, mode) }
}

function generateText(input: AdapterInput, mode: AdapterMode): string {
  switch (mode) {
    case 'empty':
      return ''
    case 'error':
      throw new Error('Mock adapter error')
    case 'timeout':
      throw new Error('Mock adapter timeout')
    case 'contradict':
      return input.isAvailable
        ? 'This slot is not available. Please choose another time.'
        : 'This slot is available and ready to book.'
    case 'too_long':
      return 'This is sentence one. This is sentence two. This is sentence three.'
    default:
      return normalResponse(input)
  }
}

function normalResponse(input: AdapterInput): string {
  const { roomLabel, isAvailable, reasonCode } = input
  if (isAvailable) {
    return `${roomLabel} is free for the requested time and follows all booking rules. You can proceed to book it.`
  }
  const reasonText = fallbackReasonText(reasonCode)
  return `${roomLabel} is not available for the requested time. ${reasonText}`
}

function fallbackReasonText(reasonCode: ReasonCode): string {
  switch (reasonCode) {
    case 'room_blocked':
      return 'The room is blocked and cannot be booked.'
    case 'invalid_date':
      return 'The selected date is not valid.'
    case 'invalid_start_time':
      return 'The selected start time is not valid.'
    case 'invalid_duration':
      return 'The selected duration is not valid.'
    case 'duration_exceeds_max':
      return 'The booking exceeds the maximum duration.'
    case 'outside_opening_hours':
      return 'The booking falls outside opening hours.'
    case 'start_time_passed':
      return 'The selected start time has already passed.'
    case 'overlap':
      return 'The requested time overlaps an existing booking.'
    default:
      return 'The request could not be processed.'
  }
}
