import { type FormEvent } from 'react'
import { getDurationOptions } from '../domain/bookingRules'
import { formatDuration } from '../domain/timeUtils'
import type { BookingRequest } from '../domain/types'

interface BookingFormProps {
  date: string
  startTime: string
  durationMinutes: number
  onDateChange: (date: string) => void
  onStartTimeChange: (time: string) => void
  onDurationChange: (duration: number) => void
  onSubmit: (request: BookingRequest) => void
}

export function BookingForm({
  date,
  startTime,
  durationMinutes,
  onDateChange,
  onStartTimeChange,
  onDurationChange,
  onSubmit,
}: BookingFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit({ date, startTime, durationMinutes })
  }

  return (
    <section className="card" aria-labelledby="booking-form-title">
      <p className="eyebrow">New booking</p>
      <h2 id="booking-form-title" className="section-title">Book this room</h2>

      <form className="booking-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => onDateChange(event.target.value)}
            />
          </label>

          <label className="field">
            <span>Start time</span>
            <input
              type="time"
              value={startTime}
              onChange={(event) => onStartTimeChange(event.target.value)}
            />
          </label>

          <label className="field">
            <span>Duration</span>
            <select
              value={durationMinutes}
              onChange={(event) => onDurationChange(Number(event.target.value))}
            >
              {getDurationOptions().map((minutes) => (
                <option key={minutes} value={minutes}>
                  {formatDuration(minutes)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button type="submit" className="btn-primary">
          Book room
        </button>
      </form>
    </section>
  )
}
