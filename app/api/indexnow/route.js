/**
 * Sanity publish webhook -> IndexNow.
 *
 * Sanity calls this when content is published (projection: {_type, "slug": slug.current}).
 * When SANITY_WEBHOOK_SECRET is set (Vercel) and the same secret is configured on the Sanity
 * webhook, unsigned calls are rejected. Without it the endpoint stays open, which is low risk
 * because the request is never trusted for URLs. It only picks from the pages we
 * already publish, checks that a given slug really exists, and tells search engines about
 * public URLs on gtportugal.com.
 */
import { isValidSignature, SIGNATURE_HEADER_NAME } from '@sanity/webhook'
import { getCategories } from '@/lib/content'
import { getAllInsights } from '@/lib/insights'
import { submitToIndexNow } from '@/lib/indexnow'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const FIXED = {
  homePage: ['/'],
  aboutPage: ['/about'],
  textilesPage: ['/textiles'],
  contactPage: ['/contact'],
  featureCards: ['/about'],
  siteSettings: ['/'],
  impactPage: ['/sustainability', '/about/compliance', '/about/industry-certifications', '/about/our-process'],
}

// Best-effort limit per server instance: 20 calls / 10 minutes
let calls = []
const json = (body, status = 200) => Response.json(body, { status })

export async function POST(request) {
  const now = Date.now()
  calls = calls.filter((t) => now - t < 10 * 60 * 1000)
  if (calls.length >= 20) return json({ ok: false, error: 'rate_limited' }, 429)
  calls.push(now)

  const raw = await request.text().catch(() => '')
  const secret = process.env.SANITY_WEBHOOK_SECRET
  if (secret) {
    const signature = request.headers.get(SIGNATURE_HEADER_NAME) || ''
    const valid = await isValidSignature(raw, signature, secret).catch(() => false)
    if (!valid) return json({ ok: false, error: 'invalid_signature' }, 401)
  }
  let body = {}
  try { body = JSON.parse(raw) || {} } catch {}
  const type = typeof body._type === 'string' ? body._type : ''
  const slug = typeof body.slug === 'string' ? body.slug : ''

  let paths = FIXED[type] ? [...FIXED[type]] : []
  if (type === 'insight' && slug) {
    const insights = await getAllInsights().catch(() => [])
    if (insights.some((a) => a.slug === slug)) paths = [`/insights/${slug}`, '/insights', '/']
  }
  if (type === 'textileCategory' && slug) {
    const categories = await getCategories().catch(() => [])
    if (categories.some((c) => c.slug === slug)) paths = [`/textiles/${slug}`, '/textiles', '/']
  }
  if (!paths.length) return json({ ok: true, submitted: 0, note: 'nothing to submit for this document' })

  try {
    const result = await submitToIndexNow(paths)
    return json({ ...result, paths }, result.ok ? 200 : 502)
  } catch (err) {
    console.error('[indexnow]', err?.message || err)
    return json({ ok: false, error: 'send_failed' }, 502)
  }
}

// Handy for a quick check in a browser; does not submit anything
export async function GET() {
  return json({ ok: true, service: 'indexnow-webhook' })
}
