import { useEffect, useState } from 'react'
import {
  fetchAvailabilityByKey,
  saveAvailability,
} from '../lib/availability.js'
import { toDateKey } from '../lib/dates.js'
import './AdminSlotEditor.css'

const emptyPeriod = { start: '08:00', end: '13:00' }
const defaultPeriods = [
  { start: '08:00', end: '13:00' },
  { start: '18:00', end: '22:00' },
]

const defaultSchedule = {
  isClosed: false,
  note: '',
  periods: defaultPeriods.map((period) => ({ ...period })),
}

function getSaveErrorMessage(error) {
  if (error?.code === 'permission-denied') {
    return 'Permission denied. Make sure you are signed in with the doctor account and Firestore rules allow this user to write.'
  }

  if (error?.code === 'unavailable' || error?.code === 'deadline-exceeded') {
    return 'Firebase is not reachable right now. Check your internet connection and try again.'
  }

  return error?.message || 'Failed to save schedule. Please try again.'
}

function ScheduleEditor({ dateKey }) {
  const [schedule, setSchedule] = useState(defaultSchedule)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    fetchAvailabilityByKey(dateKey)
      .then((data) => {
        if (cancelled) return
        if (data) {
          setSchedule({
            isClosed: Boolean(data.isClosed),
            note: data.note || '',
            periods: data.periods?.length ? data.periods : [{ ...emptyPeriod }],
          })
        } else {
          setSchedule({
            ...defaultSchedule,
            periods: defaultPeriods.map((period) => ({ ...period })),
          })
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load schedule for this date.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [dateKey])

  function updatePeriod(index, field, value) {
    setSchedule((prev) => ({
      ...prev,
      periods: prev.periods.map((period, i) =>
        i === index ? { ...period, [field]: value } : period,
      ),
    }))
  }

  function addPeriod() {
    setSchedule((prev) => ({
      ...prev,
      periods: [...prev.periods, { ...emptyPeriod }],
    }))
  }

  function removePeriod(index) {
    setSchedule((prev) => ({
      ...prev,
      periods: prev.periods.filter((_, i) => i !== index),
    }))
  }

  async function handleSave(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')

    const payload = {
      isClosed: schedule.isClosed,
      note: schedule.note.trim(),
      periods: schedule.isClosed ? [] : schedule.periods,
    }

    try {
      await saveAvailability(dateKey, payload)
      setMessage('Schedule saved. Patients will see the update on the website.')
    } catch (saveError) {
      setError(getSaveErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="admin-message">Loading schedule…</p>
  }

  return (
    <form className="admin-editor" onSubmit={handleSave}>
      <label className="admin-toggle">
        <input
          type="checkbox"
          checked={schedule.isClosed}
          onChange={(event) =>
            setSchedule((prev) => ({ ...prev, isClosed: event.target.checked }))
          }
        />
        <span>Mark this day as closed</span>
      </label>

      {!schedule.isClosed && (
        <div className="admin-periods">
          <div className="admin-periods__header">
            <strong>Clinic time periods</strong>
            <button type="button" className="btn btn-secondary" onClick={addPeriod}>
              Add period
            </button>
          </div>

          {schedule.periods.map((period, index) => (
            <div key={index} className="admin-period-row">
              <label>
                Start
                <input
                  type="time"
                  value={period.start}
                  onChange={(event) =>
                    updatePeriod(index, 'start', event.target.value)
                  }
                  required
                />
              </label>
              <label>
                End
                <input
                  type="time"
                  value={period.end}
                  onChange={(event) =>
                    updatePeriod(index, 'end', event.target.value)
                  }
                  required
                />
              </label>
              {schedule.periods.length > 1 && (
                <button
                  type="button"
                  className="btn btn-text"
                  onClick={() => removePeriod(index)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <label className="admin-field">
        <span>Note for patients (optional)</span>
        <input
          type="text"
          value={schedule.note}
          onChange={(event) =>
            setSchedule((prev) => ({ ...prev, note: event.target.value }))
          }
          placeholder="e.g. Morning only, Holiday"
        />
      </label>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Saving…' : 'Save schedule'}
      </button>
    </form>
  )
}

export default function AdminSlotEditor() {
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()))

  return (
    <div className="admin-slot-editor">
      <label className="admin-field">
        <span>Select date</span>
        <input
          type="date"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
        />
      </label>

      <ScheduleEditor key={selectedDate} dateKey={selectedDate} />
    </div>
  )
}
