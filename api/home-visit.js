import { Resend } from 'resend'

const rateLimitMap = new Map()
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 5

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim()
  return req.socket?.remoteAddress || 'unknown'
}

function isRateLimited(ip) {
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { start: now, count: 1 })
    return false
  }

  entry.count += 1
  return entry.count > RATE_LIMIT_MAX
}

function validatePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 13
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!process.env.RESEND_API_KEY || !process.env.DOCTOR_EMAIL) {
    return res.status(500).json({ error: 'Email service is not configured' })
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  const ip = getClientIp(req)
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' })
  }

  const {
    name,
    phone,
    address,
    preferredDateTime,
    reason,
    age,
    website,
  } = req.body || {}

  if (website) {
    return res.status(400).json({ error: 'Invalid submission' })
  }

  if (!name?.trim() || !address?.trim() || !preferredDateTime?.trim() || !reason?.trim()) {
    return res.status(400).json({ error: 'Please fill in all required fields' })
  }

  if (!validatePhone(phone)) {
    return res.status(400).json({ error: 'A valid phone number is required' })
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL || 'Sanjeevani Clinic <onboarding@resend.dev>'

  const html = `
    <h2>New home visit request</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
    <p><strong>Address / area:</strong> ${escapeHtml(address)}</p>
    <p><strong>Preferred date & time:</strong> ${escapeHtml(preferredDateTime)}</p>
    ${age ? `<p><strong>Age:</strong> ${escapeHtml(age)}</p>` : ''}
    <p><strong>Reason:</strong> ${escapeHtml(reason)}</p>
    <hr />
    <p>Please call the patient to verify and confirm the appointment.</p>
  `

  try {
    const { error } = await resend.emails.send({
      from: fromAddress,
      to: process.env.DOCTOR_EMAIL,
      subject: `Home visit request from ${name.trim()}`,
      html,
    })

    if (error) {
      console.error(error)
      return res.status(500).json({ error: 'Failed to send email' })
    }

    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Failed to send email' })
  }
}
