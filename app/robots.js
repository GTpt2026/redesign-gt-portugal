/**
 * robots.txt — the site is public and indexable (launched 2026-12-10).
 * Keep in step with the `robots` metadata in app/layout.js.
 */
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: 'https://gtportugal.com/sitemap.xml',
  }
}
