import type { Booking } from '../domain/types'

export const CURRENT_TIME = { date: '2026-11-08', time: '09:00' }

export const EXISTING_BOOKINGS: readonly Booking[] = Object.freeze([
  { id: 'bk-001', roomId: 'lib-301', date: '2026-11-08', startTime: '10:00', durationMinutes: 60 },
  { id: 'bk-002', roomId: 'lib-301', date: '2026-11-08', startTime: '13:00', durationMinutes: 90 },
  { id: 'bk-003', roomId: 'lib-301', date: '2026-11-08', startTime: '16:30', durationMinutes: 60 },
  { id: 'bk-004', roomId: 'lib-301', date: '2026-11-09', startTime: '09:00', durationMinutes: 120 },
  { id: 'bk-005', roomId: 'lib-301', date: '2026-11-10', startTime: '14:00', durationMinutes: 30 },
  { id: 'bk-006', roomId: 'sci-b12', date: '2026-11-08', startTime: '10:00', durationMinutes: 60 },
  { id: 'bk-007', roomId: 'sci-b12', date: '2026-11-08', startTime: '11:00', durationMinutes: 120 },
  { id: 'bk-008', roomId: 'sci-b12', date: '2026-11-09', startTime: '13:00', durationMinutes: 60 },
  { id: 'bk-009', roomId: 'media-suite', date: '2026-11-08', startTime: '14:00', durationMinutes: 120 },
  { id: 'bk-010', roomId: 'media-suite', date: '2026-11-09', startTime: '10:00', durationMinutes: 90 },
  { id: 'bk-011', roomId: 'eng-e2', date: '2026-11-12', startTime: '10:00', durationMinutes: 60 },
].map((booking) => Object.freeze(booking)))
