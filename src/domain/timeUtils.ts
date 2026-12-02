const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR
const MS_PER_DAY = MINUTES_PER_DAY * 60 * 1000

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function parseTime(time: string): number | null {
  const match = TIME_PATTERN.exec(time)
  if (!match) return null
  return Number(match[1]) * MINUTES_PER_HOUR + Number(match[2])
}

export function formatTime(minutesOfDay: number): string {
  const hours = Math.floor(minutesOfDay / MINUTES_PER_HOUR)
  const minutes = minutesOfDay % MINUTES_PER_HOUR
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR)
  const remainder = minutes % MINUTES_PER_HOUR
  if (hours === 0) return `${remainder} minutes`
  const hourLabel = hours === 1 ? '1 hour' : `${hours} hours`
  if (remainder === 0) return hourLabel
  return `${hourLabel} ${remainder} minutes`
}

export function addMinutesToTime(time: string, minutesToAdd: number): string {
  const base = parseTime(time)
  if (base === null) return time
  return formatTime(base + minutesToAdd)
}

function parseDayNumber(date: string): number | null {
  const match = DATE_PATTERN.exec(date)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const timestamp = Date.UTC(year, month - 1, day)
  const check = new Date(timestamp)

  const isRealCalendarDate =
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  return isRealCalendarDate ? timestamp / MS_PER_DAY : null
}

export function isValidDate(date: string): boolean {
  return parseDayNumber(date) !== null
}

export function toAbsoluteMinutes(date: string, time: string): number | null {
  const dayNumber = parseDayNumber(date)
  const minutesOfDay = parseTime(time)
  if (dayNumber === null || minutesOfDay === null) return null
  return dayNumber * MINUTES_PER_DAY + minutesOfDay
}

export function formatDateLabel(date: string): string {
  const dayNumber = parseDayNumber(date)
  if (dayNumber === null) return date
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(dayNumber * MS_PER_DAY))
}
