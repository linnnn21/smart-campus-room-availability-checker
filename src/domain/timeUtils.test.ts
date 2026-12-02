import { describe, expect, it } from 'vitest'
import { addMinutesToTime, formatDuration, formatTime, isValidDate, parseTime, toAbsoluteMinutes } from './timeUtils'

describe('parseTime', () => {
  it('converts HH:mm into minutes since midnight', () => {
    expect(parseTime('08:00')).toBe(480)
    expect(parseTime('22:30')).toBe(1350)
  })

  it('rejects malformed or out-of-range times', () => {
    expect(parseTime('9:00')).toBeNull()
    expect(parseTime('24:00')).toBeNull()
    expect(parseTime('10:60')).toBeNull()
    expect(parseTime('')).toBeNull()
  })
})

describe('formatTime', () => {
  it('pads hours and minutes', () => {
    expect(formatTime(540)).toBe('09:00')
    expect(formatTime(1350)).toBe('22:30')
  })
})

describe('formatDuration', () => {
  it('describes durations in minutes and hours', () => {
    expect(formatDuration(30)).toBe('30 minutes')
    expect(formatDuration(60)).toBe('1 hour')
    expect(formatDuration(90)).toBe('1 hour 30 minutes')
    expect(formatDuration(120)).toBe('2 hours')
  })
})

describe('addMinutesToTime', () => {
  it('adds a duration to a start time', () => {
    expect(addMinutesToTime('10:30', 90)).toBe('12:00')
  })
})

describe('isValidDate', () => {
  it('accepts real calendar dates', () => {
    expect(isValidDate('2026-11-08')).toBe(true)
    expect(isValidDate('2028-02-29')).toBe(true)
  })

  it('rejects impossible or malformed dates', () => {
    expect(isValidDate('2026-02-30')).toBe(false)
    expect(isValidDate('2026-13-01')).toBe(false)
    expect(isValidDate('08/11/2026')).toBe(false)
    expect(isValidDate('')).toBe(false)
  })
})

describe('toAbsoluteMinutes', () => {
  it('returns null for an invalid date or time', () => {
    expect(toAbsoluteMinutes('2026-02-30', '10:00')).toBeNull()
    expect(toAbsoluteMinutes('2026-11-08', '99:00')).toBeNull()
  })

  it('places consecutive days exactly 24 hours apart', () => {
    const first = toAbsoluteMinutes('2026-11-08', '10:00')
    const second = toAbsoluteMinutes('2026-11-09', '10:00')
    expect(first).not.toBeNull()
    expect(second! - first!).toBe(24 * 60)
  })
})
