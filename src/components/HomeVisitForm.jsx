import { useState } from 'react'
import { submitHomeVisitRequest } from '../lib/api.js'
import './HomeVisitForm.css'

const initialForm = {
  name: '',
  phone: '',
  address: '',
  preferredDateTime: '',
  reason: '',
  age: '',
  consent: false,
  website: '',
}

function validatePhone(phone) {
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 13
}

export default function HomeVisitForm() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [submitError, setSubmitError] = useState('')

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  function validate() {
    const nextErrors = {}

    if (!form.name.trim()) nextErrors.name = 'Name is required'
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required'
    } else if (!validatePhone(form.phone)) {
      nextErrors.phone = 'Enter a valid phone number (10–13 digits)'
    }
    if (!form.address.trim()) nextErrors.address = 'Address or area is required'
    if (!form.preferredDateTime.trim()) {
      nextErrors.preferredDateTime = 'Preferred date/time is required'
    }
    if (!form.reason.trim()) nextErrors.reason = 'Please briefly describe the reason'
    if (!form.consent) nextErrors.consent = 'Consent is required'

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')

    if (!validate()) return

    setStatus('submitting')

    try {
      await submitHomeVisitRequest({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        preferredDateTime: form.preferredDateTime.trim(),
        reason: form.reason.trim(),
        age: form.age.trim(),
        website: form.website,
      })
      setStatus('success')
      setForm(initialForm)
    } catch (error) {
      setStatus('idle')
      setSubmitError(error.message)
    }
  }

  if (status === 'success') {
    return (
      <div className="form-success">
        <h2>Request sent</h2>
        <p>
          Thank you. The doctor will review your request and call you on the
          phone number you provided to confirm the home visit.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setStatus('idle')}>
          Submit another request
        </button>
      </div>
    )
  }

  return (
    <form className="home-visit-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label className="form-field">
          <span>Full name *</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            autoComplete="name"
          />
          {errors.name && <em>{errors.name}</em>}
        </label>

        <label className="form-field">
          <span>Phone number *</span>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
            placeholder="+91 86553 38546"
          />
          {errors.phone && <em>{errors.phone}</em>}
        </label>

        <label className="form-field form-field--full">
          <span>Address / area *</span>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            placeholder="House no., street, landmark, city"
          />
          {errors.address && <em>{errors.address}</em>}
        </label>

        <label className="form-field">
          <span>Preferred date & time *</span>
          <input
            type="text"
            name="preferredDateTime"
            value={form.preferredDateTime}
            onChange={handleChange}
            placeholder="e.g. Tomorrow morning, 10 AM"
          />
          {errors.preferredDateTime && <em>{errors.preferredDateTime}</em>}
        </label>

        <label className="form-field">
          <span>Age (optional)</span>
          <input
            type="text"
            name="age"
            value={form.age}
            onChange={handleChange}
            inputMode="numeric"
          />
        </label>

        <label className="form-field form-field--full">
          <span>Reason for visit *</span>
          <textarea
            name="reason"
            value={form.reason}
            onChange={handleChange}
            rows={3}
            placeholder="Brief symptoms or reason for home visit"
          />
          {errors.reason && <em>{errors.reason}</em>}
        </label>
      </div>

      <label className="form-consent">
        <input
          type="checkbox"
          name="consent"
          checked={form.consent}
          onChange={handleChange}
        />
        <span>
          I agree that my details will be shared with the doctor to arrange a
          home visit.
        </span>
      </label>
      {errors.consent && <em className="consent-error">{errors.consent}</em>}

      <input
        type="text"
        name="website"
        value={form.website}
        onChange={handleChange}
        className="honeypot"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {submitError && <p className="form-error">{submitError}</p>}

      <button
        type="submit"
        className="btn btn-primary"
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? 'Sending…' : 'Request home visit'}
      </button>
    </form>
  )
}
