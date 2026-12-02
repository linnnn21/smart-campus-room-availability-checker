import type { Room } from './types'

export const OPENING_MINUTES = 8 * 60
export const CLOSING_MINUTES = 22 * 60
export const MAX_DURATION_MINUTES = 120
export const DURATION_STEP_MINUTES = 30
export const DEFAULT_DURATION_MINUTES = 60

export function isRoomBookable(room: Room): boolean {
  return room.status !== 'blocked'
}

export function getDurationOptions(): number[] {
  const options: number[] = []
  for (let minutes = DURATION_STEP_MINUTES; minutes <= MAX_DURATION_MINUTES; minutes += DURATION_STEP_MINUTES) {
    options.push(minutes)
  }
  return options
}

export function generateBookingId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
