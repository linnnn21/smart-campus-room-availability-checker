import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ROOM_FILTERS,
  countBlockedRooms,
  filterRooms,
  getEquipmentOptions,
  hasActiveFilters,
  toggleEquipment,
  updateAttendees,
} from './roomFilters'
import type { Room } from './types'

const ROOMS: readonly Room[] = [
  { id: 'small', name: 'Small', capacity: 4, equipment: ['Whiteboard'], status: 'available' },
  { id: 'medium', name: 'Medium', capacity: 6, equipment: ['Whiteboard', 'Display screen'], status: 'available' },
  {
    id: 'large',
    name: 'Large',
    capacity: 10,
    equipment: ['Display screen', 'Video conferencing camera', 'Sound system'],
    status: 'available',
  },
  { id: 'blocked', name: 'Blocked', capacity: 50, equipment: ['Sound system'], status: 'blocked' },
]

const ids = (rooms: readonly Room[]) => rooms.map((room) => room.id)

describe('filterRooms', () => {
  it('F1: keeps rooms whose capacity is at least the number of attendees', () => {
    expect(ids(filterRooms(ROOMS, { ...DEFAULT_ROOM_FILTERS, attendees: 5 }))).toEqual(['medium', 'large'])
  })

  it('F1: includes a room whose capacity exactly equals the attendee count', () => {
    expect(ids(filterRooms(ROOMS, { ...DEFAULT_ROOM_FILTERS, attendees: 4 }))).toEqual(['small', 'medium', 'large'])
    expect(ids(filterRooms(ROOMS, { ...DEFAULT_ROOM_FILTERS, attendees: 10 }))).toEqual(['large'])
  })

  it('F2: keeps only rooms that contain every selected equipment item', () => {
    const result = filterRooms(ROOMS, {
      attendees: 1,
      requiredEquipment: ['Display screen', 'Sound system'],
    })
    expect(ids(result)).toEqual(['large'])
  })

  it('F2: applies no equipment restriction when nothing is selected', () => {
    expect(ids(filterRooms(ROOMS, DEFAULT_ROOM_FILTERS))).toEqual(['small', 'medium', 'large'])
  })

  it('F2: returns no rooms when one selected item is missing from every room', () => {
    const result = filterRooms(ROOMS, { attendees: 1, requiredEquipment: ['Whiteboard', 'Projector'] })
    expect(result).toEqual([])
  })

  it('F3: never returns a blocked room, even with no other restriction', () => {
    expect(ids(filterRooms(ROOMS, DEFAULT_ROOM_FILTERS))).not.toContain('blocked')
  })

  it('F3: never returns a blocked room even when it matches every criterion', () => {
    const result = filterRooms(ROOMS, { attendees: 40, requiredEquipment: ['Sound system'] })
    expect(result).toEqual([])
  })

  it('F4: returns an empty list when no room matches the filters', () => {
    expect(filterRooms(ROOMS, { attendees: 11, requiredEquipment: [] })).toEqual([])
  })

  it('does not modify the rooms it receives', () => {
    const frozen = Object.freeze(ROOMS.map((room) => Object.freeze({ ...room })))
    expect(() => filterRooms(frozen, { attendees: 5, requiredEquipment: ['Sound system'] })).not.toThrow()
    expect(frozen).toHaveLength(ROOMS.length)
  })
})

describe('getEquipmentOptions', () => {
  it('lists each bookable equipment item once, sorted alphabetically', () => {
    expect(getEquipmentOptions(ROOMS)).toEqual([
      'Display screen',
      'Sound system',
      'Video conferencing camera',
      'Whiteboard',
    ])
  })

  it('leaves out equipment that only blocked rooms have', () => {
    const onlyBlocked: readonly Room[] = [
      { id: 'a', name: 'A', capacity: 2, equipment: ['Kettle'], status: 'blocked' },
    ]
    expect(getEquipmentOptions(onlyBlocked)).toEqual([])
  })
})

describe('countBlockedRooms', () => {
  it('counts the blocked rooms', () => {
    expect(countBlockedRooms(ROOMS)).toBe(1)
  })
})

describe('filter state updates', () => {
  it('parses attendee input and never goes below one', () => {
    expect(updateAttendees(DEFAULT_ROOM_FILTERS, '7').attendees).toBe(7)
    expect(updateAttendees(DEFAULT_ROOM_FILTERS, '0').attendees).toBe(1)
    expect(updateAttendees(DEFAULT_ROOM_FILTERS, '').attendees).toBe(1)
    expect(updateAttendees(DEFAULT_ROOM_FILTERS, '2.9').attendees).toBe(2)
  })

  it('adds and removes equipment without duplicating it', () => {
    const added = toggleEquipment(DEFAULT_ROOM_FILTERS, 'Whiteboard', true)
    expect(added.requiredEquipment).toEqual(['Whiteboard'])
    expect(toggleEquipment(added, 'Whiteboard', true).requiredEquipment).toEqual(['Whiteboard'])
    expect(toggleEquipment(added, 'Whiteboard', false).requiredEquipment).toEqual([])
  })

  it('does not mutate the criteria it receives', () => {
    const criteria = { attendees: 3, requiredEquipment: ['Whiteboard'] }
    toggleEquipment(criteria, 'Sound system', true)
    updateAttendees(criteria, '9')
    expect(criteria).toEqual({ attendees: 3, requiredEquipment: ['Whiteboard'] })
  })

  it('reports whether any filter is active', () => {
    expect(hasActiveFilters(DEFAULT_ROOM_FILTERS)).toBe(false)
    expect(hasActiveFilters({ ...DEFAULT_ROOM_FILTERS, attendees: 2 })).toBe(true)
    expect(hasActiveFilters({ ...DEFAULT_ROOM_FILTERS, requiredEquipment: ['Whiteboard'] })).toBe(true)
  })
})
