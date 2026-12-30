/** @type {import('next').NextConfig} */

// Static media is replaced by renaming files (hero-v2.mp4, denim-v2.webp, ...),
// so a week of browser/CDN cache (plus a month of stale-while-revalidate) is
// safe and removes repeat downloads. Production only: in development a swapped
// image should show up on the next reload.
const mediaCache = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }]

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Nobody may show the site inside a frame (clickjacking). Only this CSP directive: no script policy.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig = {
  // Images edited in Sanity are served from its CDN (already resized and converted to WebP/AVIF)
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/**' }],
  },
  // Old gtportugal.com URLs (previous CMS) → their new equivalents, so external links and
  // search-engine rankings keep working after the domain points to this site.
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: true })
    return [
      to('/about-us', '/about'),
      to('/about-us/our-process', '/about'),
      to('/about-us/contact', '/contact'),
      to('/about-us/privacy-policy', '/privacy-policy'),
      to('/about-us/terms-of-service', '/terms-of-service'),
      to('/about-us/fichaoperacao_norte2030_gt-portugal.pdf/@@download/file', '/docs/fichaoperacao_norte2030_gt-portugal.pdf'),
      to('/contact-us', '/contact'),
      to('/contact-form', '/contact'),
      to('/footwear', '/textiles'),
      to('/homeware', '/textiles'),
      to('/login', '/'),
      to('/search', '/'),
      to('/index', '/'),
    ]
  },
  async headers() {
    if (process.env.NODE_ENV !== 'production') return []
    return [
      { source: '/images/:path*', headers: mediaCache },
      { source: '/videos/:path*', headers: mediaCache },
      // Basic hardening headers for every page (no CSP: it could block Typekit/Sanity)
      { source: '/:path*', headers: securityHeaders },
    ]
  },
}

export default nextConfig
