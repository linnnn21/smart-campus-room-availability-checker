import type { Room } from '../domain/types'

export const ROOMS: readonly Room[] = Object.freeze<Room[]>([
  {
    id: 'lib-301',
    name: 'Library Study Room 301',
    capacity: 6,
    equipment: ['Display screen', 'Whiteboard', 'Video conferencing camera', 'HDMI and USB-C cables'],
    status: 'available',
  },
  {
    id: 'sci-b12',
    name: 'Science Block B12 Group Room',
    capacity: 4,
    equipment: ['Display screen', 'Whiteboard'],
    status: 'available',
  },
  {
    id: 'media-suite',
    name: 'Media Production Suite',
    capacity: 10,
    equipment: ['Display screen', 'Whiteboard', 'Video conferencing camera', 'Sound system'],
    status: 'available',
  },
  {
    id: 'eng-e2',
    name: 'Engineering Seminar Room E2',
    capacity: 20,
    equipment: ['Display screen', 'Sound system', 'Lectern microphone'],
    status: 'blocked',
    blockedReason: 'Closed for ceiling repairs until 30 November 2026.',
  },
])
