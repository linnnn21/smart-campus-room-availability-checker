import {
  CLOSING_MINUTES,
  MAX_DURATION_MINUTES,
  OPENING_MINUTES,
  isRoomBookable,
} from './bookingRules'
import {
  addMinutesToTime,
  formatTime,
  isValidDate,
  parseTime,
  toAbsoluteMinutes,
} from './timeUtils'
import type { Booking, BookingAttempt, BookingRequest, Moment, Room } from './types'

interface Interval {
  start: number
  end: number
}

function toInterval(date: string, startTime: string, durationMinutes: number): Interval | null {
  const start = toAbsoluteMinutes(date, startTime)
  if (start === null) return null
  return { start, end: start + durationMinutes }
}

function intervalsOverlap(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end
}

function isWithinOpeningHours(startOfDay: number, durationMinutes: number): boolean {
  return startOfDay >= OPENING_MINUTES && startOfDay + durationMinutes <= CLOSING_MINUTES
}

function hasOverlapInRoom(room: Room, bookings: readonly Booking[], requested: Interval): boolean {
  return bookings.some((existing) => {
    if (existing.roomId !== room.id) return false
    const existingInterval = toInterval(existing.date, existing.startTime, existing.durationMinutes)
    return existingInterval !== null && intervalsOverlap(requested, existingInterval)
  })
}

export function getBookingError(
  room: Room,
  bookings: readonly Booking[],
  request: BookingRequest,
  now: Moment,
): string | null {
  if (!isRoomBookable(room)) {
    return room.blockedReason ?? 'This room is blocked and cannot be booked.'
  }

  if (!isValidDate(request.date)) {
    return 'Please choose a valid date.'
  }

  const startOfDay = parseTime(request.startTime)
  if (startOfDay === null) {
    return 'Please choose a valid start time.'
  }

  const { durationMinutes } = request
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    return 'Please choose a booking duration.'
  }
  if (durationMinutes > MAX_DURATION_MINUTES) {
    return `Maximum booking duration is ${MAX_DURATION_MINUTES} minutes. Please select a duration of 120 minutes or less.`
  }

  if (!isWithinOpeningHours(startOfDay, durationMinutes)) {
    return `Bookings must start and finish between ${formatTime(OPENING_MINUTES)} and ${formatTime(CLOSING_MINUTES)}.`
  }

  const requested = toInterval(request.date, request.startTime, durationMinutes)
  const nowMinutes = toAbsoluteMinutes(now.date, now.time)
  if (requested === null || nowMinutes === null) {
    return 'Please choose a valid date and time.'
  }

  if (requested.start < nowMinutes) {
    return 'The selected start time has already passed.'
  }

  if (hasOverlapInRoom(room, bookings, requested)) {
    return 'This time overlaps an existing booking. Please choose a different start time or duration.'
  }

  return null
}

export function attemptBooking(
  room: Room,
  bookings: readonly Booking[],
  request: BookingRequest,
  now: Moment,
  id: string,
): BookingAttempt {
  const error = getBookingError(room, bookings, request, now)
  if (error !== null) {
    return { ok: false, message: error }
  }

  const booking: Booking = {
    id,
    roomId: room.id,
    date: request.date,
    startTime: request.startTime,
    durationMinutes: request.durationMinutes,
  }
  return { ok: true, booking, bookings: [...bookings, booking] }
}

export function getRoomBookings(bookings: readonly Booking[], roomId: string): Booking[] {
  return bookings.filter((booking) => booking.roomId === roomId)
}

export function getBookingsOnDate(bookings: readonly Booking[], date: string): Booking[] {
  return bookings
    .filter((booking) => booking.date === date)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
}

export function getBookingEndTime(booking: Booking): string {
  return addMinutesToTime(booking.startTime, booking.durationMinutes)
}
