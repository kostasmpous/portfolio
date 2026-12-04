// Shared Salesforce helpers for the Vercel functions in api/.
// Files under api/_lib are not exposed as routes (Vercel skips paths starting with "_").
//
// Auth is the OAuth 2.0 client credentials flow on a Connected App / External Client App.
// Environment variables (Vercel → Settings → Environment Variables):
//   SF_LOGIN_URL      the org's My Domain URL, e.g. https://yourname-dev-ed.develop.my.salesforce.com
//   SF_CLIENT_ID      the app's consumer key
//   SF_CLIENT_SECRET  the app's consumer secret
//   SF_API_VERSION    optional, defaults to v62.0

export function isConfigured() {
  return Boolean(process.env.SF_LOGIN_URL && process.env.SF_CLIENT_ID && process.env.SF_CLIENT_SECRET)
}

async function getToken() {
  // Accept the My Domain with or without a scheme or trailing slash.
  const domain = process.env.SF_LOGIN_URL.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')
  const loginUrl = `https://${domain}`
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

// Calls the Salesforce REST API. `path` starts after /services/data/vXX.X, e.g. "/sobjects/Lead".
export async function sfRequest(path, { method = 'GET', body } = {}) {
  const { access_token, instance_url } = await getToken()
  const version = process.env.SF_API_VERSION || 'v62.0'
  const res = await fetch(`${instance_url}/services/data/${version}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${access_token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`Salesforce ${method} ${path} failed: ${res.status} ${await res.text()}`)
  return res.status === 204 ? null : res.json()
}
