/**
 * /llms.txt — a short, plain-text map of the site for AI assistants (llmstxt.org format).
 * Built from the same content as the pages (categories, Insights, contact details), so it never
 * goes stale; the company summary reuses the copy already on the home and About pages.
 */
import { getCategories, getSiteSettings } from '@/lib/content'
import { getAllInsights } from '@/lib/insights'
import { homeTextDefaults } from '@/content/defaults/pages.mjs'

export const revalidate = 3600

const BASE = 'https://gtportugal.com'
const oneLine = (s = '') => String(s).replace(/\s+/g, ' ').trim()
const link = (title, path, note) => `- [${title}](${BASE}${path})${note ? `: ${oneLine(note)}` : ''}`

export async function GET() {
  const [settings, categories, insights] = await Promise.all([
    getSiteSettings(),
    getCategories().catch(() => []),
    getAllInsights().catch(() => []),
  ])

  const lines = [
    '# GT Portugal',
    '',
    `> ${oneLine(homeTextDefaults.intro.text)} Offices in ${settings.address}; supply chain in the Northern Region of Portugal.`,
    '',
    'GT Portugal is a garment manufacturer: it develops and produces clothing for fashion brands, with a focus on responsible development and production (GOTS, BCI and OEKO-TEX certified products, ISO 9001 quality management).',
    '',
    '## Company',
    link('Home', '/', 'Overview, key figures and client testimonials'),
    link('About GT Portugal', '/about', 'Mission, values and history'),
    link('Our process', '/about/our-process', 'How a garment goes from development to delivery'),
    link('Compliance', '/about/compliance', 'Social compliance, health and safety'),
    link('Industry certifications', '/about/industry-certifications', 'GOTS, BCI, OEKO-TEX, ISO 9001 and others'),
    link('Sustainability', '/sustainability', 'Environmental and social commitments'),
    link('Contact', '/contact', 'Contact form for new projects and enquiries'),
    '',
    '## Textiles (product categories)',
    link('All textiles', '/textiles'),
    ...categories.map((c) => link(c.title, `/textiles/${c.slug}`, c.cardDescription || c.tagline)),
    '',
    '## Insights (articles)',
    link('All insights', '/insights'),
    ...insights.slice(0, 15).map((a) => link(a.title, `/insights/${a.slug}`, a.excerpt)),
    '',
    '## Contact',
    `- Email: ${settings.email}`,
    `- Phone: ${settings.phone}`,
    `- Address: ${settings.address}`,
    `- Sitemap: ${BASE}/sitemap.xml`,
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=3600' },
  })
}
