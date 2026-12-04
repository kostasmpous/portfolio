// Vercel serverless function: GET /api/health
// A small check that the API side of the Vercel deployment is running.
// Salesforce endpoints (e.g. /api/contact) will live next to this file.
export function GET() {
  return Response.json({ ok: true, time: new Date().toISOString() })
}
