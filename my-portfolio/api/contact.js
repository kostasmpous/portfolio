// Vercel serverless function: POST /api/contact
// Turns a message from the site's contact form into a Lead in Salesforce.
//
// Salesforce access uses the OAuth 2.0 client credentials flow on a Connected App
// (or External Client App). Set these in Vercel → Settings → Environment Variables:
//   SF_LOGIN_URL      the org's My Domain URL, e.g. https://yourname-dev-ed.develop.my.salesforce.com
//   SF_CLIENT_ID      the app's consumer key
//   SF_CLIENT_SECRET  the app's consumer secret
//   SF_API_VERSION    optional, defaults to v62.0
// Until they are set, the endpoint answers 503 and the form tells visitors to email instead.

const LIMITS = { name: 120, email: 80, company: 255, message: 5000 }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const fail = (status, error) => Response.json({ ok: false, error }, { status })

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

async function getToken(loginUrl) {
  const res = await fetch(`${loginUrl}/services/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.SF_CLIENT_ID,
      client_secret: process.env.SF_CLIENT_SECRET,
    }),
  })
  if (!res.ok) throw new Error(`Salesforce token request failed: ${res.status} ${await res.text()}`)
  return res.json() // { access_token, instance_url, ... }
}

export async function POST(request) {
  const loginUrl = process.env.SF_LOGIN_URL?.replace(/\/+$/, '')
  if (!loginUrl || !process.env.SF_CLIENT_ID || !process.env.SF_CLIENT_SECRET) {
    return fail(503, 'not_configured')
  }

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
    const { access_token, instance_url } = await getToken(loginUrl)
    const version = process.env.SF_API_VERSION || 'v62.0'
    const res = await fetch(`${instance_url}/services/data/${version}/sobjects/Lead`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    })
    if (!res.ok) throw new Error(`Lead insert failed: ${res.status} ${await res.text()}`)
    return Response.json({ ok: true })
  } catch (err) {
    console.error(err)
    return fail(502, 'salesforce_error')
  }
}
