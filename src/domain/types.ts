export type RoomStatus = 'available' | 'blocked'

export interface Room {
  id: string
  name: string
  capacity: number
  equipment: string[]
  status: RoomStatus
  blockedReason?: string
}

export interface BookingRequest {
  date: string
  startTime: string
  durationMinutes: number
}

export interface Booking extends BookingRequest {
  id: string
  roomId: string
}

export interface Moment {
  date: string
  time: string
}

export type BookingAttempt =
  | { ok: true; booking: Booking; bookings: Booking[] }
  | { ok: false; message: string }
