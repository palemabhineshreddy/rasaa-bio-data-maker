// Daily KPI table for the Bandhan KPI dashboard → JSON {rows, meta}
// Usage (from analytics/): GA4_PROPERTY_ID=536859155 node kpi.mjs <out.json> [START=2026-09-01] [END=yesterday]
import { BetaAnalyticsDataClient } from '@google-analytics/data'
import { writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const PROPERTY = process.env.GA4_PROPERTY_ID
const [OUT, START = '2026-09-01', END_ARG] = process.argv.slice(2)
if (!PROPERTY || !OUT) { console.error('Usage: GA4_PROPERTY_ID=… node kpi.mjs <out.json> [start] [end]'); process.exit(1) }
const END = END_ARG || new Date(Date.now() - 86400000).toISOString().slice(0, 10)
const client = new BetaAnalyticsDataClient()
const property = `properties/${PROPERTY}`
const dateRanges = [{ startDate: START, endDate: END }]

async function run(dimensions, metrics, extra = {}) {
  const [res] = await client.runReport({
    property, dateRanges, limit: 100000,
    dimensions: dimensions.map(name => ({ name })),
    metrics: metrics.map(name => ({ name })), ...extra,
  })
  return (res.rows || []).map(r => [...r.dimensionValues.map(v => v.value), ...r.metricValues.map(v => Number(v.value))])
}
const evFilter = names => ({ dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: names } } } })
const iso = d => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`

const EVENTS = { builder_started: 'builders', preview_viewed: 'previews', pdf_downloaded: 'downloads', builder_exited: 'left_builder',
  pdf_download_failed: 'failed_downloads', feedback_submitted: 'feedback', photo_uploaded: 'photos', template_selected: 'template_changes',
  whatsapp_shared: 'whatsapp_shares' }

// Visitors per product. Every page tags itself with a GA4 content group (home, biodata, blog, later invites,
// matchmaking) since 2026-12-05; earlier visits have none and were all the biodata app.
const PRODUCTS = ['home', 'biodata', 'blog', 'invites', 'matchmaking']
const [base, devices, sources, events, mobileEv, steps, products] = await Promise.all([
  run(['date'], ['totalUsers', 'newUsers', 'sessions', 'engagementRate']),
  run(['date', 'deviceCategory'], ['totalUsers']),
  run(['date', 'sessionSource'], ['totalUsers']),
  run(['date', 'eventName'], ['totalUsers'], evFilter(Object.keys(EVENTS))),
  run(['date', 'deviceCategory', 'eventName'], ['totalUsers'], evFilter(['builder_started', 'pdf_downloaded'])),
  run(['date', 'customEvent:step_number', 'eventName'], ['totalUsers'], evFilter(['step_viewed', 'step_completed'])),
  run(['date', 'contentGroup'], ['totalUsers']),
])

const days = new Map()
const row = d => {
  if (!days.has(d)) days.set(d, { date: d, visitors: 0, new_visitors: 0, sessions: 0, engaged_pct: null, mobile_visitors: 0,
    from_chatgpt: 0, from_google: 0, from_direct: 0, from_other: 0, google_clicks: 0, google_views: 0, google_position: null,
    builders: 0, step1_seen: 0, step1_done: 0, previews: 0, downloads: 0, mobile_builders: 0, mobile_downloads: 0,
    left_builder: 0, ...Object.fromEntries(PRODUCTS.map(p => [`visitors_${p}`, 0])), failed_downloads: 0, feedback: 0, photos: 0, template_changes: 0, whatsapp_shares: 0 })
  return days.get(d)
}
for (const [d, u, n, s, e] of base) Object.assign(row(iso(d)), { visitors: u, new_visitors: n, sessions: s, engaged_pct: Math.round(e * 1000) / 10 })
for (const [d, dev, u] of devices) if (dev === 'mobile') row(iso(d)).mobile_visitors += u
for (const [d, src, u] of sources) {
  const r = row(iso(d)), s = src.toLowerCase()
  if (s.includes('chatgpt') || s.includes('openai')) r.from_chatgpt += u
  else if (s.includes('google')) r.from_google += u
  else if (s === '(direct)') r.from_direct += u
  else r.from_other += u
}
for (const [d, ev, u] of events) row(iso(d))[EVENTS[ev]] = u
for (const [d, dev, ev, u] of mobileEv) if (dev === 'mobile') row(iso(d))[ev === 'builder_started' ? 'mobile_builders' : 'mobile_downloads'] += u
for (const [d, group, u] of products) {
  const p = PRODUCTS.includes(group) ? group : (!group || group === '(not set)') ? 'biodata' : null
  if (p) row(iso(d))[`visitors_${p}`] += u
}
for (const [d, step, ev, u] of steps) if (step === '1') row(iso(d))[ev === 'step_viewed' ? 'step1_seen' : 'step1_done'] += u

// Search Console (ADC token; runs ~3 days behind). bandhan.app 301s to theweddinglabs.com since 2026-12-05,
// so clicks move from one property to the other: add both, so search traffic reads as one line.
const SC_SITES = ['sc-domain:bandhan.app', 'sc-domain:theweddinglabs.com']
const scUsed = []
try {
  const token = execSync('gcloud auth print-access-token --impersonate-service-account=ga4-reader@bandhan-analytics.iam.gserviceaccount.com --scopes=https://www.googleapis.com/auth/webmasters.readonly 2>/dev/null', { encoding: 'utf8' }).trim()
  const sum = new Map()   // date → { clicks, views, posWeighted }
  for (const site of SC_SITES) {
    const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'x-goog-user-project': 'bandhan-analytics' },
      body: JSON.stringify({ startDate: START, endDate: END, dimensions: ['date'], rowLimit: 1000 }),
    })
    const j = await res.json()
    if (!res.ok) { console.error(`Search Console ${site} skipped:`, j.error?.message || res.status); continue }
    scUsed.push(site)
    for (const r of j.rows || []) {
      const t = sum.get(r.keys[0]) || { clicks: 0, views: 0, posWeighted: 0 }
      t.clicks += r.clicks; t.views += r.impressions; t.posWeighted += r.position * r.impressions
      sum.set(r.keys[0], t)
    }
  }
  for (const [d, t] of sum) Object.assign(row(d), { google_clicks: t.clicks, google_views: t.views, google_position: t.views ? Math.round(t.posWeighted / t.views * 10) / 10 : null })
} catch (e) { console.error('Search Console skipped:', e.message) }

const rows = [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1))
const meta = [
  { label: 'Source', value: `Google Analytics 4 property ${PROPERTY} (users per day per event) and Google Search Console ${scUsed.join(' + ') || '(not available)'}` },
  { label: 'Range', value: `${START} to ${END}` },
  { label: 'Pulled', value: new Date().toISOString().slice(0, 10) },
  { label: 'Notes', value: 'Builder step events start mid-October 2026. 20–21 Nov 2026 include local test traffic. Search Console runs ~3 days behind. visitors_<product>: people who opened that product (one person can count in several); before 2026-12-05 all visits count as biodata.' },
]
writeFileSync(OUT, JSON.stringify({ rows, meta }))
console.log(`${rows.length} days → ${OUT}`)
