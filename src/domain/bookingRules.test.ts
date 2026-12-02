import { afterEach, describe, expect, it } from 'vitest'
import { generateBookingId, getDurationOptions, isRoomBookable } from './bookingRules'
import type { Room } from './types'

const room: Room = { id: 'r', name: 'R', capacity: 2, equipment: [], status: 'available' }

describe('getDurationOptions', () => {
  it('offers 30 minute steps up to the 120 minute maximum', () => {
    expect(getDurationOptions()).toEqual([30, 60, 90, 120])
  })
})

describe('isRoomBookable', () => {
  it('treats available rooms as bookable and blocked rooms as not bookable', () => {
    expect(isRoomBookable(room)).toBe(true)
    expect(isRoomBookable({ ...room, status: 'blocked' })).toBe(false)
  })
})

describe('generateBookingId', () => {
  const originalCrypto = globalThis.crypto

  afterEach(() => {
    Object.defineProperty(globalThis, 'crypto', {
      value: originalCrypto,
      writable: true,
      configurable: true,
    })
  })

  it('uses crypto.randomUUID when available', () => {
    const fixedId = '11111111-2222-3333-4444-555555555555'
    Object.defineProperty(globalThis, 'crypto', {
      value: { randomUUID: () => fixedId },
      writable: true,
      configurable: true,
    })

    expect(generateBookingId()).toBe(fixedId)
  })

  it('falls back to a generated id when crypto.randomUUID is unavailable', () => {
    Object.defineProperty(globalThis, 'crypto', {
      value: {},
      writable: true,
      configurable: true,
    })

    const id = generateBookingId()
    expect(id).toMatch(/^bk-[0-9a-z]+-[0-9a-z]+$/)
    expect(id.length).toBeGreaterThanOrEqual(10)
  })

  it('falls back when crypto is undefined entirely', () => {
    Object.defineProperty(globalThis, 'crypto', {
      value: undefined,
      writable: true,
      configurable: true,
    })

    const id = generateBookingId()
    expect(id).toMatch(/^bk-[0-9a-z]+-[0-9a-z]+$/)
  })
})
