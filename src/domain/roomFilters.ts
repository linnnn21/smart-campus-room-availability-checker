import { isRoomBookable } from './bookingRules'
import type { Room } from './types'

export interface RoomFilterCriteria {
  attendees: number
  requiredEquipment: string[]
}

export const DEFAULT_ROOM_FILTERS: RoomFilterCriteria = {
  attendees: 1,
  requiredEquipment: [],
}

export function filterRooms(rooms: readonly Room[], criteria: RoomFilterCriteria): Room[] {
  return rooms.filter(
    (room) =>
      isRoomBookable(room) &&
      room.capacity >= criteria.attendees &&
      criteria.requiredEquipment.every((item) => room.equipment.includes(item)),
  )
}

export function getEquipmentOptions(rooms: readonly Room[]): string[] {
  const bookableRooms = rooms.filter(isRoomBookable)
  const items = new Set(bookableRooms.flatMap((room) => room.equipment))
  return [...items].sort((a, b) => a.localeCompare(b))
}

export function countBlockedRooms(rooms: readonly Room[]): number {
  return rooms.filter((room) => !isRoomBookable(room)).length
}

export function hasActiveFilters(criteria: RoomFilterCriteria): boolean {
  return (
    criteria.attendees !== DEFAULT_ROOM_FILTERS.attendees ||
    criteria.requiredEquipment.length > 0
  )
}

export function updateAttendees(criteria: RoomFilterCriteria, rawValue: string): RoomFilterCriteria {
  const parsed = Math.floor(Number(rawValue))
  const attendees = Number.isFinite(parsed) && parsed >= 1 ? parsed : DEFAULT_ROOM_FILTERS.attendees
  return { ...criteria, attendees }
}

export function toggleEquipment(
  criteria: RoomFilterCriteria,
  item: string,
  selected: boolean,
): RoomFilterCriteria {
  const others = criteria.requiredEquipment.filter((existing) => existing !== item)
  return { ...criteria, requiredEquipment: selected ? [...others, item] : others }
}
