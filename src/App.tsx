import { useState } from 'react'
import { BookingForm } from './components/BookingForm'
import { BookingSchedule } from './components/BookingSchedule'
import { FeedbackMessage, type Feedback } from './components/FeedbackMessage'
import { RoomDetails } from './components/RoomDetails'
import { RoomFilters } from './components/RoomFilters'
import { RoomList } from './components/RoomList'
import { ExplanationPanel } from './components/ExplanationPanel'
import { CURRENT_TIME, EXISTING_BOOKINGS } from './data/demoSchedule'
import { ROOMS } from './data/rooms'
import { attemptBooking, getBookingEndTime, getRoomBookings } from './domain/availability'
import { explainAvailability } from './domain/explainAvailability'
import { createMockLlmAdapter } from './domain/mockLlmAdapter'
import { getExplanation, type ExplanationOutput } from './domain/explanationService'
import { DEFAULT_DURATION_MINUTES, generateBookingId } from './domain/bookingRules'
import {
  DEFAULT_ROOM_FILTERS,
  countBlockedRooms,
  filterRooms,
  getEquipmentOptions,
  type RoomFilterCriteria,
} from './domain/roomFilters'
import { formatDateLabel } from './domain/timeUtils'
import type { Booking, BookingRequest } from './domain/types'

function App() {
  const [bookings, setBookings] = useState<readonly Booking[]>(EXISTING_BOOKINGS)
  const [criteria, setCriteria] = useState<RoomFilterCriteria>(DEFAULT_ROOM_FILTERS)
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(CURRENT_TIME.date)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [explainEnabled, setExplainEnabled] = useState(false)
  const [startTime, setStartTime] = useState('11:00')
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_DURATION_MINUTES)
  const mockAdapter = createMockLlmAdapter('ok')

  const matchingRooms = filterRooms(ROOMS, criteria)
  const selectedRoom = matchingRooms.find((room) => room.id === selectedRoomId) ?? null
  const equipmentOptions = getEquipmentOptions(ROOMS)
  const blockedCount = countBlockedRooms(ROOMS)

  const explanationOutput: ExplanationOutput | null = (() => {
    if (!selectedRoom || !explainEnabled) return null
    const result = explainAvailability(selectedRoom, bookings, { date: selectedDate, startTime, durationMinutes }, CURRENT_TIME)
    return getExplanation({ roomLabel: selectedRoom.name, result, adapter: mockAdapter })
  })()

  function handleRoomSelect(roomId: string) {
    setSelectedRoomId(roomId)
    setFeedback(null)
  }

  function handleBookingSubmit(request: BookingRequest) {
    if (!selectedRoom) return

    try {
      const attempt = attemptBooking(selectedRoom, bookings, request, CURRENT_TIME, generateBookingId())

      if (!attempt.ok) {
        setFeedback({ tone: 'error', message: attempt.message })
        return
      }

      setBookings(attempt.bookings)
      setFeedback({
        tone: 'success',
        message: `${selectedRoom.name} is booked on ${formatDateLabel(request.date)} from ${attempt.booking.startTime} to ${getBookingEndTime(attempt.booking)}.`,
      })
    } catch {
      setFeedback({
        tone: 'error',
        message: 'Something went wrong while booking the room. Please try again.',
      })
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <p className="eyebrow eyebrow--light">University dashboard</p>
          <h1>Smart Campus Room Availability Checker</h1>
          <p className="app-header-clock">
            Current time: {formatDateLabel(CURRENT_TIME.date)}, {CURRENT_TIME.time} (fixed demo clock)
          </p>
        </div>
      </header>

      <main className="dashboard">
        <div className="column">
          <RoomFilters
            criteria={criteria}
            equipmentOptions={equipmentOptions}
            onChange={setCriteria}
          />
          <RoomList
            rooms={matchingRooms}
            selectedRoomId={selectedRoom?.id ?? null}
            blockedCount={blockedCount}
            onSelect={handleRoomSelect}
          />
        </div>

        <div className="column">
          {selectedRoom ? (
            <>
              <RoomDetails room={selectedRoom} />
              <FeedbackMessage feedback={feedback} />
              <BookingForm
                date={selectedDate}
                startTime={startTime}
                durationMinutes={durationMinutes}
                onDateChange={setSelectedDate}
                onStartTimeChange={setStartTime}
                onDurationChange={setDurationMinutes}
                onSubmit={handleBookingSubmit}
              />
              <ExplanationPanel
                output={explanationOutput}
                onToggle={() => setExplainEnabled((prev) => !prev)}
                enabled={explainEnabled}
              />
            </>
          ) : (
            <section className="card empty-state">
              <p className="empty-state-title">Select a room</p>
              <p className="muted">
                Choose a room from the list to see its details, schedule and booking form.
              </p>
            </section>
          )}
        </div>

        {selectedRoom && (
          <div className="dashboard-full">
            <BookingSchedule
              date={selectedDate}
              bookings={getRoomBookings(bookings, selectedRoom.id)}
            />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
