import type { Room } from '../domain/types'

interface RoomListProps {
  rooms: readonly Room[]
  selectedRoomId: string | null
  blockedCount: number
  onSelect: (roomId: string) => void
}

export function RoomList({ rooms, selectedRoomId, blockedCount, onSelect }: RoomListProps) {
  return (
    <section className="card" aria-labelledby="room-list-title">
      <div className="card-header">
        <div>
          <p className="eyebrow">Catalog</p>
          <h2 id="room-list-title" className="section-title">Matching rooms</h2>
        </div>
        <span className="tag">
          {rooms.length} {rooms.length === 1 ? 'room' : 'rooms'}
        </span>
      </div>

      {rooms.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">No rooms match your filters.</p>
          <p className="muted">Try fewer attendees or fewer required equipment items.</p>
        </div>
      ) : (
        <ul className="room-list">
          {rooms.map((room) => {
            const isSelected = room.id === selectedRoomId
            return (
              <li key={room.id}>
                <button
                  type="button"
                  className={isSelected ? 'room-card room-card--selected' : 'room-card'}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(room.id)}
                >
                  <span className="room-card-name">{room.name}</span>
                  <span className="room-card-meta">
                    Up to {room.capacity} people · {room.equipment.join(', ')}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {blockedCount > 0 && (
        <p className="muted blocked-count-note">
          {blockedCount} blocked {blockedCount === 1 ? 'room is' : 'rooms are'} hidden from these results.
        </p>
      )}
    </section>
  )
}
