import { siteConfig } from '../config/site.js'

const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: siteConfig.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const weekdayFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: siteConfig.timezone,
  weekday: 'short',
})

const dayMonthFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: siteConfig.timezone,
  day: 'numeric',
  month: 'short',
})

export function toDateKey(date) {
  return dateKeyFormatter.format(date)
}

export function getUpcomingDates(count = 14) {
  const dates = []
  const today = new Date()

  for (let i = 0; i < count; i += 1) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    dates.push(date)
  }

  return dates
}

export function formatDayLabel(date) {
  return weekdayFormatter.format(date)
}

export function formatDateLabel(date) {
  return dayMonthFormatter.format(date)
}

export function formatPeriod(period) {
  return `${period.start} – ${period.end}`
}
