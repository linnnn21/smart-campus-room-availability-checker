import { getBookingEndTime, getBookingsOnDate } from '../domain/availability'
import { formatDateLabel } from '../domain/timeUtils'
import type { Booking } from '../domain/types'

interface BookingScheduleProps {
  date: string
  bookings: readonly Booking[]
}

export function BookingSchedule({ date, bookings }: BookingScheduleProps) {
  const dayBookings = getBookingsOnDate(bookings, date)

  return (
    <section className="card" aria-labelledby="schedule-title">
      <div className="card-header">
        <div>
          <p className="eyebrow">Schedule</p>
          <h2 id="schedule-title" className="section-title">
            {date ? formatDateLabel(date) : 'Choose a date'}
          </h2>
        </div>
        <span className="tag">
          {dayBookings.length} {dayBookings.length === 1 ? 'booking' : 'bookings'}
        </span>
      </div>

      {dayBookings.length === 0 ? (
        <p className="empty">No bookings on this date.</p>
      ) : (
        <ul className="schedule-list">
          {dayBookings.map((booking) => (
            <li key={booking.id}>
              <span className="time-range">
                {booking.startTime} to {getBookingEndTime(booking)}
              </span>
              <span className="muted">{booking.durationMinutes} min</span>
              <span className="tag tag--booked">Booked</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
