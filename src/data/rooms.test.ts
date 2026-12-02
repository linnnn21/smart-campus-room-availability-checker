import { describe, expect, it } from 'vitest'
import { ROOMS } from './rooms'

describe('room catalog', () => {
  it('contains at least four rooms with unique IDs', () => {
    const ids = ROOMS.map((room) => room.id)
    expect(ROOMS.length).toBeGreaterThanOrEqual(4)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('includes at least one blocked room and rooms with different capacities', () => {
    expect(ROOMS.some((room) => room.status === 'blocked')).toBe(true)
    expect(new Set(ROOMS.map((room) => room.capacity)).size).toBeGreaterThan(1)
  })

  it('gives every room an independent equipment list', () => {
  for (let i = 0; i < ROOMS.length; i++) {
    for (let j = i + 1; j < ROOMS.length; j++) {
      expect(ROOMS[i].equipment).not.toBe(ROOMS[j].equipment)
    }
  }
})

  it('is frozen so the seed data cannot be changed at runtime', () => {
    expect(Object.isFrozen(ROOMS)).toBe(true)
  })
})
