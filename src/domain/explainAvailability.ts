import { getBookingError } from './availability'
import type { Booking, BookingRequest, Moment, Room } from './types'

export type ReasonCode =
  | 'available'
  | 'room_blocked'
  | 'invalid_date'
  | 'invalid_start_time'
  | 'invalid_duration'
  | 'duration_exceeds_max'
  | 'outside_opening_hours'
  | 'start_time_passed'
  | 'overlap'
  | 'invalid_request'

export interface AvailabilityResult {
  isAvailable: boolean
  reasonCode: ReasonCode
  errorMessage: string | null
}

const ERROR_PATTERNS: { code: ReasonCode; pattern: RegExp }[] = [
  { code: 'invalid_date', pattern: /valid date/i },
  { code: 'invalid_start_time', pattern: /valid start time/i },
   { code: 'duration_exceeds_max', pattern: /maximum booking duration/i },
  { code: 'invalid_duration', pattern: /booking duration/i },
  { code: 'outside_opening_hours', pattern: /between .* and/i },
  { code: 'start_time_passed', pattern: /already passed/i },
  { code: 'overlap', pattern: /overlaps/i },
]

function classifyError(message: string, room: Room): ReasonCode {
  if (room.status === 'blocked') return 'room_blocked'
  for (const { code, pattern } of ERROR_PATTERNS) {
    if (pattern.test(message)) return code
  }
  return 'invalid_request'
}

export function explainAvailability(
  room: Room,
  bookings: readonly Booking[],
  request: BookingRequest,
  now: Moment,
): AvailabilityResult {
  const error = getBookingError(room, bookings, request, now)
  if (error === null) {
    return { isAvailable: true, reasonCode: 'available', errorMessage: null }
  }
  return { isAvailable: false, reasonCode: classifyError(error, room), errorMessage: error }
}
