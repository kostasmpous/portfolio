// Vercel serverless function: GET /api/projects
// Returns the Portfolio_Project__c records marked "Show on Website", shaped like the
// `projects` array in src/data.js. Vercel's CDN caches the answer for 5 minutes, so a
// new or edited record shows up on the site within about that long.
// Until Salesforce is configured it answers 503 and the site keeps using src/data.js.
import { isConfigured, sfRequest } from './_lib/salesforce.js'

const SOQL = `
  SELECT Id, Name, Area__c, Year__c, Context__c, Description__c, Tags__c, Icon__c, Url__c
  FROM Portfolio_Project__c
  WHERE Show_on_Website__c = true
  ORDER BY Sort_Order__c ASC NULLS LAST, CreatedDate DESC
  LIMIT 50`

const CACHE = 'public, s-maxage=300, stale-while-revalidate=86400'

function toProject(r) {
  return {
    id: r.Id,
    title: r.Name,
    area: r.Area__c || 'salesforce',
    year: r.Year__c || '',
    context: r.Context__c || '',
    desc: r.Description__c || '',
    tags: (r.Tags__c || '').split(/[,;]/).map((t) => t.trim()).filter(Boolean),
    icon: r.Icon__c || undefined,
    url: r.Url__c || undefined,
  }
}

export async function GET() {
  if (!isConfigured()) return Response.json({ ok: false, error: 'not_configured' }, { status: 503 })
  try {
    const data = await sfRequest(`/query?q=${encodeURIComponent(SOQL.replace(/\s+/g, ' ').trim())}`)
    return Response.json(
      { ok: true, projects: data.records.map(toProject) },
      { headers: { 'Cache-Control': CACHE } },
    )
  } catch (err) {
    console.error(err)
    return Response.json({ ok: false, error: 'salesforce_error' }, { status: 502 })
  }
}
