import { describe, expect, it } from 'vitest'
import { getBookingError } from '../domain/availability'
import { EXISTING_BOOKINGS } from './demoSchedule'
import { ROOMS } from './rooms'

const FAR_PAST_NOW = { date: '2000-01-01', time: '00:00' }

describe('demo schedule', () => {
  it('gives every room at least one booking record', () => {
    for (const room of ROOMS) {
      expect(EXISTING_BOOKINGS.some((booking) => booking.roomId === room.id)).toBe(true)
    }
  })

  it('only links bookings to rooms that exist, with unique booking IDs', () => {
    const roomIds = new Set(ROOMS.map((room) => room.id))
    const bookingIds = EXISTING_BOOKINGS.map((booking) => booking.id)
    expect(EXISTING_BOOKINGS.every((booking) => roomIds.has(booking.roomId))).toBe(true)
    expect(new Set(bookingIds).size).toBe(bookingIds.length)
  })

  it('stores seeded bookings without overlaps inside each room', () => {
    for (const booking of EXISTING_BOOKINGS) {
      const room = ROOMS.find((candidate) => candidate.id === booking.roomId)
      if (!room) throw new Error(`Unknown room for booking ${booking.id}`)

      const otherBookings = EXISTING_BOOKINGS.filter(
        (candidate) => candidate.roomId === room.id && candidate.id !== booking.id,
      )
      const error = getBookingError(
        { ...room, status: 'available' },
        otherBookings,
        booking,
        FAR_PAST_NOW,
      )
      expect(error, `booking ${booking.id}`).toBeNull()
    }
  })

  it('is frozen so the seed bookings cannot be changed at runtime', () => {
    expect(Object.isFrozen(EXISTING_BOOKINGS)).toBe(true)
    expect(EXISTING_BOOKINGS.every((booking) => Object.isFrozen(booking))).toBe(true)
  })
})
