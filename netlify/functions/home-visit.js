import { Resend } from 'resend'

const rateLimitMap = new Map()
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 5

function getClientIp(event) {
  return event.headers['client-ip'] || event.headers['x-nf-client-connection-ip'] || 'unknown'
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

export async function handler(event, context) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    }
  }

  if (!process.env.RESEND_API_KEY || !process.env.DOCTOR_EMAIL) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Email service is not configured' }),
    }
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  const ip = getClientIp(event)
  if (isRateLimited(ip)) {
    return {
      statusCode: 429,
      body: JSON.stringify({ error: 'Too many requests. Please try again later.' }),
    }
  }

  let body = {}
  try {
    body = JSON.parse(event.body || '{}')
  } catch {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid JSON request body' }),
    }
  }

  const {
    name,
    phone,
    address,
    preferredDateTime,
    reason,
    age,
    website,
  } = body

  if (website) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid submission' }),
    }
  }

  if (!name?.trim() || !address?.trim() || !preferredDateTime?.trim() || !reason?.trim()) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Please fill in all required fields' }),
    }
  }

  if (!validatePhone(phone)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'A valid phone number is required' }),
    }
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
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Failed to send email' }),
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true }),
    }
  } catch (error) {
    console.error(error)
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to send email' }),
    }
  }
}
