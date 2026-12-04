// Vercel serverless function: POST /api/contact
// Turns a message from the site's contact form into a Lead in Salesforce.
// Until the Salesforce environment variables are set (see _lib/salesforce.js), it answers
// 503 and the form tells visitors to email instead.
import { isConfigured, sfRequest } from './_lib/salesforce.js'

const LIMITS = { name: 120, email: 80, company: 255, message: 5000 }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const fail = (status, error) => Response.json({ ok: false, error }, { status })

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function POST(request) {
  if (!isConfigured()) return fail(503, 'not_configured')

  let body
  try {
    body = await request.json()
  } catch {
    return fail(400, 'invalid_json')
  }

  // Honeypot: real visitors never see or fill this field, bots often do.
  if (clean(body.website, 200)) return Response.json({ ok: true })

  const name = clean(body.name, LIMITS.name)
  const email = clean(body.email, LIMITS.email)
  const company = clean(body.company, LIMITS.company)
  const message = clean(body.message, LIMITS.message)
  if (!name || !message || !EMAIL_RE.test(email)) return fail(400, 'invalid_fields')

  const cut = name.lastIndexOf(' ')
  const lead = {
    FirstName: cut > 0 ? name.slice(0, cut).slice(0, 40) : undefined,
    LastName: (cut > 0 ? name.slice(cut + 1) : name).slice(0, 80),
    Email: email,
    Company: company || 'Not provided',
    Description: message,
    LeadSource: 'Web',
  }

  try {
    await sfRequest('/sobjects/Lead', { method: 'POST', body: lead })
    return Response.json({ ok: true })
  } catch (err) {
    console.error(err)
    return fail(502, 'salesforce_error')
  }
}
