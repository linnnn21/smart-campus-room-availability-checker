// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

afterEach(cleanup)

const LIBRARY = /Library Study Room 301/
const SCIENCE = /Science Block B12 Group Room/
const MEDIA = /Media Production Suite/
const ENGINEERING = /Engineering Seminar Room E2/

function setAttendees(count: number) {
  fireEvent.change(screen.getByLabelText('Number of attendees'), { target: { value: String(count) } })
}

function toggleEquipment(name: string) {
  fireEvent.click(screen.getByRole('checkbox', { name }))
}

function selectRoom(name: RegExp) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function setBookingDate(date: string) {
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: date } })
}

function setStartTime(time: string) {
  fireEvent.change(screen.getByLabelText('Start time'), { target: { value: time } })
}

function submitBooking() {
  fireEvent.click(screen.getByRole('button', { name: 'Book room' }))
}

describe('F1: capacity filter', () => {
  it('shows only rooms with enough capacity for the number of attendees', () => {
    render(<App />)
    setAttendees(5)

    expect(screen.getByRole('button', { name: LIBRARY })).toBeTruthy()
    expect(screen.getByRole('button', { name: MEDIA })).toBeTruthy()
    expect(screen.queryByRole('button', { name: SCIENCE })).toBeNull()
  })

  it('narrows the list as the attendee count rises', () => {
    render(<App />)
    setAttendees(8)

    expect(screen.queryByRole('button', { name: LIBRARY })).toBeNull()
    expect(screen.getByRole('button', { name: MEDIA })).toBeTruthy()
  })
})

describe('F2: equipment filter', () => {
  it('shows only rooms containing every selected equipment item', () => {
    render(<App />)
    toggleEquipment('Video conferencing camera')

    expect(screen.getByRole('button', { name: LIBRARY })).toBeTruthy()
    expect(screen.getByRole('button', { name: MEDIA })).toBeTruthy()
    expect(screen.queryByRole('button', { name: SCIENCE })).toBeNull()

    toggleEquipment('Sound system')

    expect(screen.queryByRole('button', { name: LIBRARY })).toBeNull()
    expect(screen.getByRole('button', { name: MEDIA })).toBeTruthy()
  })
})

describe('F3: blocked rooms', () => {
  it('never lists a blocked room, even with generous filters', () => {
    render(<App />)
    expect(screen.queryByRole('button', { name: ENGINEERING })).toBeNull()

    setAttendees(20)
    toggleEquipment('Sound system')

    expect(screen.queryByRole('button', { name: ENGINEERING })).toBeNull()
    expect(screen.getByText(/1 blocked room is hidden/)).toBeTruthy()
  })
})

describe('F4: empty state', () => {
  it('explains when no rooms match the filters and recovers after clearing them', () => {
    render(<App />)
    setAttendees(11)

    expect(screen.getByText('No rooms match your filters.')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.queryByText('No rooms match your filters.')).toBeNull()
    expect(screen.getByRole('button', { name: LIBRARY })).toBeTruthy()
  })

  it('shows the empty state when equipment items no single room has are combined', () => {
    render(<App />)
    toggleEquipment('Sound system')
    toggleEquipment('HDMI and USB-C cables')

    expect(screen.getByText('No rooms match your filters.')).toBeTruthy()
  })
})

describe('F5: room selection', () => {
  it('shows a prompt until a room is chosen', () => {
    render(<App />)
    expect(screen.getByText('Select a room')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Book room' })).toBeNull()
  })

  it('updates the details and schedule when a different room is selected', () => {
    render(<App />)

    selectRoom(SCIENCE)
    expect(screen.getByRole('heading', { level: 2, name: 'Science Block B12 Group Room' })).toBeTruthy()
    expect(screen.getByRole('button', { name: SCIENCE }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('11:00 to 13:00')).toBeTruthy()

    selectRoom(LIBRARY)
    expect(screen.getByRole('heading', { level: 2, name: 'Library Study Room 301' })).toBeTruthy()
    expect(screen.getByText('13:00 to 14:30')).toBeTruthy()
    expect(screen.queryByText('11:00 to 13:00')).toBeNull()
  })

  it('drops the selection when filters hide the selected room', () => {
    render(<App />)
    selectRoom(SCIENCE)
    setAttendees(6)

    expect(screen.queryByRole('heading', { level: 2, name: 'Science Block B12 Group Room' })).toBeNull()
    expect(screen.getByText('Select a room')).toBeTruthy()
  })
})

describe('booking flow for the selected room', () => {
  it('rejects a time that overlaps a booking in the same room', () => {
    render(<App />)
    selectRoom(SCIENCE)
    setStartTime('10:30')
    submitBooking()

    expect(screen.getByRole('alert').textContent).toMatch(/overlaps an existing booking/)
  })

  it('allows the same time in a different room and confirms it', () => {
    render(<App />)

    selectRoom(SCIENCE)
    setStartTime('10:00')
    submitBooking()
    expect(screen.getByRole('alert').textContent).toMatch(/overlaps an existing booking/)

    selectRoom(MEDIA)
    setStartTime('10:00')
    submitBooking()

    expect(screen.getByRole('status').textContent).toMatch(/Media Production Suite is booked/)
    expect(screen.getByText('10:00 to 11:00')).toBeTruthy()
  })

  it('rejects a booking on a date that has already passed', () => {
    render(<App />)
    selectRoom(LIBRARY)
    setBookingDate('2026-11-07')
    submitBooking()

    expect(screen.getByRole('alert').textContent).toMatch(/already passed/)
  })
})

describe('main booking flow end to end', () => {
  it('confirms a free slot, lists it in the schedule and keeps the seeded bookings', () => {
    render(<App />)
    selectRoom(LIBRARY)
    setStartTime('11:00')
    submitBooking()

    expect(screen.getByRole('status').textContent).toMatch(/Library Study Room 301 is booked on .* from 11:00 to 12:00/)
    expect(screen.getByText('11:00 to 12:00')).toBeTruthy()
    expect(screen.getByText('13:00 to 14:30')).toBeTruthy()
  })

  it('offers durations from 30 minutes up to the 120 minute maximum', () => {
    render(<App />)
    selectRoom(LIBRARY)

    const options = Array.from(screen.getByLabelText('Duration').querySelectorAll('option')).map(
      (option) => option.value,
    )
    expect(options).toEqual(['30', '60', '90', '120'])
  })
})

describe('unexpected booking errors', () => {
  const originalRandomUUID = crypto.randomUUID

  afterEach(() => {
    crypto.randomUUID = originalRandomUUID
  })

  it('shows a friendly error message instead of a stack trace when the booking fails unexpectedly', () => {
    crypto.randomUUID = () => {
      throw new Error('simulated internal failure')
    }

    render(<App />)
    selectRoom(LIBRARY)
    setStartTime('11:00')
    submitBooking()

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toMatch(/Something went wrong while booking the room/)
    expect(alert.textContent).not.toMatch(/simulated internal failure/)
  })
})

describe('Explain availability feature', () => {
  it('is disabled by default and shows the toggle button', () => {
    render(<App />)
    selectRoom(LIBRARY)

    const toggle = screen.getByRole('button', { name: 'Explain availability' })
    expect(toggle).toBeTruthy()
    expect(screen.queryByText('AI explanation (informational only')).toBeNull()
  })

  it('shows an explanation when enabled and a room is selected', () => {
    render(<App />)
    selectRoom(LIBRARY)

    fireEvent.click(screen.getByRole('button', { name: 'Explain availability' }))

    expect(screen.getByText('AI explanation (informational only — not a booking confirmation)')).toBeTruthy()
    const text = screen.getByText(/Library Study Room 301 is free for the requested time/)
    expect(text).toBeTruthy()
  })

  it('clears the explanation when disabled', () => {
    render(<App />)
    selectRoom(LIBRARY)

    fireEvent.click(screen.getByRole('button', { name: 'Explain availability' }))
    expect(screen.getByText('AI explanation (informational only — not a booking confirmation)')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Hide explanation' }))
    expect(screen.queryByText('AI explanation (informational only — not a booking confirmation)')).toBeNull()
  })

  it('is clearly separate from booking status feedback', () => {
    render(<App />)
    selectRoom(LIBRARY)
    setStartTime('11:00')
    submitBooking()

    expect(screen.getByRole('status').textContent).toMatch(/Library Study Room 301 is booked/)

    fireEvent.click(screen.getByRole('button', { name: 'Explain availability' }))
    expect(screen.getByText('AI explanation (informational only — not a booking confirmation)')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toMatch(/Library Study Room 301 is booked/)
  })
})
