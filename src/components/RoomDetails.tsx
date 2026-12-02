import { CLOSING_MINUTES, MAX_DURATION_MINUTES, OPENING_MINUTES } from '../domain/bookingRules'
import { formatTime } from '../domain/timeUtils'
import type { Room } from '../domain/types'

interface RoomDetailsProps {
  room: Room
}

export function RoomDetails({ room }: RoomDetailsProps) {
  return (
    <section className="card" aria-labelledby="room-name">
      <p className="eyebrow">Selected room</p>
      <h2 id="room-name" className="section-title">{room.name}</h2>

      <dl className="facts">
        <div>
          <dt>Capacity</dt>
          <dd>{room.capacity} people</dd>
        </div>
        <div>
          <dt>Opening hours</dt>
          <dd>
            {formatTime(OPENING_MINUTES)} to {formatTime(CLOSING_MINUTES)}
          </dd>
        </div>
        <div>
          <dt>Maximum booking</dt>
          <dd>{MAX_DURATION_MINUTES} minutes</dd>
        </div>
      </dl>

      <h3 className="subsection-title">Equipment</h3>
      <ul className="equipment-list">
        {room.equipment.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}
