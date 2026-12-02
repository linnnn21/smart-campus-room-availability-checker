import { describe, expect, it } from 'vitest'
import { explainAvailability } from './explainAvailability'
import type { Booking, BookingRequest, Moment, Room } from './types'

const ROOM: Room = {
  id: 'test-room',
  name: 'Test Room',
  capacity: 4,
  equipment: ['Whiteboard'],
  status: 'available',
}

const BLOCKED_ROOM: Room = {
  ...ROOM,
  status: 'blocked',
  blockedReason: 'Under maintenance.',
}

const NOW: Moment = { date: '2026-11-08', time: '09:00' }

const EXISTING: readonly Booking[] = [
  { id: 'b1', roomId: 'test-room', date: '2026-11-08', startTime: '10:00', durationMinutes: 60 },
]

const VALID_REQUEST: BookingRequest = {
  date: '2026-11-08',
  startTime: '13:00',
  durationMinutes: 60,
}

describe('explainAvailability', () => {
  it('returns isAvailable true with reasonCode available for a free slot', () => {
    const result = explainAvailability(ROOM, EXISTING, VALID_REQUEST, NOW)
    expect(result.isAvailable).toBe(true)
    expect(result.reasonCode).toBe('available')
    expect(result.errorMessage).toBeNull()
  })

  it('returns reasonCode overlap when the time conflicts with an existing booking', () => {
    const result = explainAvailability(ROOM, EXISTING, { ...VALID_REQUEST, startTime: '10:30' }, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('overlap')
  })

  it('returns reasonCode room_blocked for a blocked room', () => {
    const result = explainAvailability(BLOCKED_ROOM, EXISTING, VALID_REQUEST, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('room_blocked')
  })

  it('returns reasonCode invalid_date for an impossible date', () => {
    const result = explainAvailability(ROOM, EXISTING, { ...VALID_REQUEST, date: '2026-02-30' }, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('invalid_date')
  })

  it('returns reasonCode invalid_start_time for a malformed time', () => {
    const result = explainAvailability(ROOM, EXISTING, { ...VALID_REQUEST, startTime: '25:00' }, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('invalid_start_time')
  })

  it('returns reasonCode start_time_passed for a past time', () => {
    const result = explainAvailability(ROOM, EXISTING, { ...VALID_REQUEST, startTime: '08:30' }, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('start_time_passed')
  })

  it('returns reasonCode outside_opening_hours for a start before 08:00', () => {
    const result = explainAvailability(ROOM, EXISTING, { ...VALID_REQUEST, startTime: '07:30' }, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('outside_opening_hours')
  })

  it('returns reasonCode duration_exceeds_max for 121 minutes', () => {
    const result = explainAvailability(ROOM, EXISTING, { ...VALID_REQUEST, durationMinutes: 121 }, NOW)
    expect(result.isAvailable).toBe(false)
    expect(result.reasonCode).toBe('duration_exceeds_max')
  })
})
