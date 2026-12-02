import { describe, expect, it } from 'vitest'
import { attemptBooking, getBookingError, getBookingsOnDate, getRoomBookings } from './availability'
import type { Booking, BookingRequest, Moment, Room } from './types'

const ROOM: Room = {
  id: 'test-room',
  name: 'Test Room',
  capacity: 4,
  equipment: ['Whiteboard'],
  status: 'available',
}

const OTHER_ROOM: Room = {
  ...ROOM,
  id: 'other-room',
  name: 'Other Room',
}

const BLOCKED_ROOM: Room = {
  ...ROOM,
  status: 'blocked',
  blockedReason: 'Under maintenance.',
}

const NOW: Moment = { date: '2026-11-08', time: '09:00' }

const EXISTING: readonly Booking[] = Object.freeze([
  Object.freeze({ id: 'b1', roomId: 'test-room', date: '2026-11-08', startTime: '10:00', durationMinutes: 60 }),
  Object.freeze({ id: 'b2', roomId: 'test-room', date: '2026-11-09', startTime: '10:00', durationMinutes: 60 }),
])

const VALID_REQUEST: BookingRequest = {
  date: '2026-11-08',
  startTime: '13:00',
  durationMinutes: 60,
}

function errorFor(overrides: Partial<BookingRequest>, room: Room = ROOM): string | null {
  return getBookingError(room, EXISTING, { ...VALID_REQUEST, ...overrides }, NOW)
}

describe('getBookingError', () => {
  it('accepts a valid request on a free slot', () => {
    expect(errorFor({})).toBeNull()
  })

  it('refuses a blocked room with its reason', () => {
    expect(getBookingError(BLOCKED_ROOM, EXISTING, VALID_REQUEST, NOW)).toBe('Under maintenance.')
  })

  it('refuses an impossible date', () => {
    expect(errorFor({ date: '2026-02-30' })).toBe('Please choose a valid date.')
  })

  it('refuses a missing or malformed start time', () => {
    expect(errorFor({ startTime: '' })).toBe('Please choose a valid start time.')
    expect(errorFor({ startTime: '25:00' })).toBe('Please choose a valid start time.')
  })

  it('refuses a zero, negative or fractional duration', () => {
    expect(errorFor({ durationMinutes: 0 })).toBe('Please choose a booking duration.')
    expect(errorFor({ durationMinutes: -30 })).toBe('Please choose a booking duration.')
    expect(errorFor({ durationMinutes: 45.5 })).toBe('Please choose a booking duration.')
  })

  it('allows exactly 120 minutes but refuses 121', () => {
    expect(errorFor({ durationMinutes: 120 })).toBeNull()
    expect(errorFor({ durationMinutes: 121 })).toBe(
  'Maximum booking duration is 120 minutes. Please select a duration of 120 minutes or less.',
)
  })

  it('refuses a start before opening time', () => {
    expect(errorFor({ startTime: '07:30' })).toMatch(/between 08:00 and 22:00/)
  })

  it('refuses a booking that finishes after closing time', () => {
    expect(errorFor({ startTime: '21:00', durationMinutes: 120 })).toMatch(/between 08:00 and 22:00/)
    expect(errorFor({ startTime: '20:00', durationMinutes: 120 })).toBeNull()
  })

  it('refuses a start time that has already passed', () => {
    expect(errorFor({ date: '2026-11-07', startTime: '10:00' })).toBe(
      'The selected start time has already passed.',
    )
    expect(errorFor({ startTime: '08:30' })).toBe('The selected start time has already passed.')
  })

  it('accepts a booking that starts exactly now', () => {
    expect(errorFor({ startTime: '09:00' })).toBeNull()
  })

  it('refuses a booking that overlaps an existing one', () => {
    expect(errorFor({ startTime: '10:30', durationMinutes: 60 })).toMatch(/overlaps/)
    expect(errorFor({ startTime: '09:30', durationMinutes: 60 })).toMatch(/overlaps/)
    expect(errorFor({ startTime: '10:00', durationMinutes: 30 })).toMatch(/overlaps/)
  })

  it('allows back-to-back bookings that touch an existing one', () => {
    expect(errorFor({ startTime: '11:00', durationMinutes: 60 })).toBeNull()
    expect(errorFor({ startTime: '09:00', durationMinutes: 60 })).toBeNull()
  })

  it('ignores existing bookings on other dates', () => {
    expect(errorFor({ date: '2026-11-09', startTime: '10:00' })).toMatch(/overlaps/)
    expect(errorFor({ date: '2026-11-10', startTime: '10:00' })).toBeNull()
  })

  it('does not treat a booking in another room as a conflict', () => {
    expect(errorFor({ startTime: '10:00', durationMinutes: 60 }, OTHER_ROOM)).toBeNull()
    expect(errorFor({ startTime: '10:30', durationMinutes: 60 }, OTHER_ROOM)).toBeNull()
  })

  it('scopes overlap checks to each room when bookings from several rooms are mixed together', () => {
    const mixed: readonly Booking[] = [
      ...EXISTING,
      { id: 'other', roomId: 'other-room', date: '2026-11-08', startTime: '13:00', durationMinutes: 60 },
    ]
    expect(getBookingError(ROOM, mixed, { ...VALID_REQUEST, startTime: '13:30' }, NOW)).toBeNull()
    expect(getBookingError(OTHER_ROOM, mixed, { ...VALID_REQUEST, startTime: '13:30' }, NOW)).toMatch(/overlaps/)
    expect(getBookingError(ROOM, mixed, { ...VALID_REQUEST, startTime: '10:30' }, NOW)).toMatch(/overlaps/)
  })
})

describe('attemptBooking', () => {
  it('returns a new list with the booking appended and leaves the original untouched', () => {
    const original = [...EXISTING]
    const attempt = attemptBooking(ROOM, EXISTING, VALID_REQUEST, NOW, 'new-id')

    expect(attempt.ok).toBe(true)
    if (!attempt.ok) return
    expect(attempt.bookings).toHaveLength(EXISTING.length + 1)
    expect(attempt.bookings[attempt.bookings.length - 1]).toEqual({
      id: 'new-id',
      roomId: ROOM.id,
      ...VALID_REQUEST,
    })
    expect(EXISTING).toEqual(original)
    expect(attempt.bookings.slice(0, EXISTING.length)).toEqual(EXISTING)
  })

  it('returns an error and no booking when the request is invalid', () => {
    const attempt = attemptBooking(ROOM, EXISTING, { ...VALID_REQUEST, startTime: '10:15' }, NOW, 'x')

    expect(attempt).toEqual({
      ok: false,
      message: 'This time overlaps an existing booking. Please choose a different start time or duration.',
    })
  })

  it('rejects the exact same start and duration as an existing booking in the same room', () => {
    const original = [...EXISTING]
    const attempt = attemptBooking(ROOM, EXISTING, { date: '2026-11-08', startTime: '10:00', durationMinutes: 60 }, NOW, 'x')

    expect(attempt.ok).toBe(false)
    expect(EXISTING).toEqual(original)
  })

  it('does not book a blocked room', () => {
    const attempt = attemptBooking(BLOCKED_ROOM, EXISTING, VALID_REQUEST, NOW, 'x')
    expect(attempt).toEqual({ ok: false, message: 'Under maintenance.' })
  })

  it('books a time that another room already holds', () => {
    const attempt = attemptBooking(OTHER_ROOM, EXISTING, { ...VALID_REQUEST, startTime: '10:00' }, NOW, 'x')

    expect(attempt.ok).toBe(true)
    if (!attempt.ok) return
    expect(attempt.booking.roomId).toBe(OTHER_ROOM.id)
  })
})

describe('getBookingsOnDate', () => {
  it('returns only that date’s bookings sorted by start time without changing the input', () => {
    const bookings: readonly Booking[] = Object.freeze([
      Object.freeze({ id: 'late', roomId: 'test-room', date: '2026-11-08', startTime: '15:00', durationMinutes: 30 }),
      Object.freeze({ id: 'other', roomId: 'test-room', date: '2026-11-09', startTime: '08:00', durationMinutes: 30 }),
      Object.freeze({ id: 'early', roomId: 'test-room', date: '2026-11-08', startTime: '09:30', durationMinutes: 30 }),
    ])

    const result = getBookingsOnDate(bookings, '2026-11-08')

    expect(result.map((booking) => booking.id)).toEqual(['early', 'late'])
    expect(bookings.map((booking) => booking.id)).toEqual(['late', 'other', 'early'])
  })
})

describe('getRoomBookings', () => {
  it('returns only the bookings belonging to the given room', () => {
    const bookings: readonly Booking[] = [
      ...EXISTING,
      { id: 'other', roomId: 'other-room', date: '2026-11-08', startTime: '13:00', durationMinutes: 60 },
    ]

    expect(getRoomBookings(bookings, 'other-room').map((booking) => booking.id)).toEqual(['other'])
    expect(getRoomBookings(bookings, 'test-room').map((booking) => booking.id)).toEqual(['b1', 'b2'])
  })
})
