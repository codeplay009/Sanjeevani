import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { siteConfig } from '../config/site.js'
import { isFirebaseConfigured } from '../lib/firebase.js'
import { fetchUpcomingAvailability } from '../lib/availability.js'
import {
  formatDateLabel,
  formatDayLabel,
  formatPeriod,
} from '../lib/dates.js'
import './SlotCalendar.css'

function ScheduleStatus({ schedule }) {
  if (!schedule) {
    return <p className="slot-status slot-status--pending">Schedule not updated</p>
  }

  if (schedule.isClosed) {
    return (
      <p className="slot-status slot-status--closed">
        Closed{schedule.note ? ` · ${schedule.note}` : ''}
      </p>
    )
  }

  if (!schedule.periods?.length) {
    return <p className="slot-status slot-status--pending">No slots set</p>
  }

  return (
    <ul className="slot-periods">
      {schedule.periods.map((period, index) => (
        <li key={`${period.start}-${period.end}-${index}`}>
          {formatPeriod(period)}
        </li>
      ))}
      {schedule.note && <li className="slot-note">{schedule.note}</li>}
    </ul>
  )
}

function SlotCalendarLoaded({ days, compact }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    fetchUpcomingAvailability(days)
      .then((data) => {
        if (!cancelled) setItems(data)
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load clinic hours. Please try again later.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [days])

  if (loading) {
    return <p className="slot-loading">Loading clinic hours…</p>
  }

  if (error) {
    return <p className="slot-error">{error}</p>
  }

  return (
    <div className={`slot-calendar ${compact ? 'slot-calendar--compact' : ''}`}>
      <div className="slot-grid">
        {items.map(({ date, key, schedule }) => (
          <article key={key} className="slot-card">
            <div className="slot-card__date">
              <span className="slot-card__day">{formatDayLabel(date)}</span>
              <span className="slot-card__label">{formatDateLabel(date)}</span>
            </div>
            <ScheduleStatus schedule={schedule} />
          </article>
        ))}
      </div>

      {!compact && (
        <p className="slot-footnote">
          Clinic visits are confirmed by phone or{' '}
          <a
            href={`https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(siteConfig.whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          . Online booking is not available.
        </p>
      )}
    </div>
  )
}

export default function SlotCalendar({ days = 14, compact = false }) {
  if (!isFirebaseConfigured()) {
    return (
      <p className="slot-error">
        Firebase is not configured yet. Add your Firebase keys to .env to load
        clinic hours.
      </p>
    )
  }

  return <SlotCalendarLoaded days={days} compact={compact} />
}

export function SlotPreview() {
  return (
    <section className="slot-preview">
      <div className="section-heading">
        <h2>Upcoming clinic hours</h2>
        <Link to="/availability" className="text-link">
          View full schedule
        </Link>
      </div>
      <SlotCalendar days={7} compact />
    </section>
  )
}
