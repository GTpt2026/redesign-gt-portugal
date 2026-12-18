import { Inter } from 'next/font/google'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import FooterAnimations from '@/components/animations/FooterAnimations'
import AttributionTracker from '@/components/AttributionTracker'
import { getCategories, getSiteSettings, getSustainabilityLinks } from '@/lib/content'
import './globals.css'

const inter = Inter({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-inter'
})

export const metadata = {
  metadataBase: new URL('https://gtportugal.com'),
  title: {
    default: 'GT Portugal: Responsible Development + Production',
    template: '%s | GT Portugal'
  },
  description: 'For four decades, GT Portugal has manufactured outstanding garments for world-leading brands, combining creativity with reliable delivery capabilities.',
  keywords: ['garments', 'textiles', 'manufacturing', 'Portugal', 'sustainable fashion'],
  // Each page declares itself as its own canonical URL on gtportugal.com
  // (also covers the *.vercel.app copy, which then points search engines to the real domain).
  alternates: { canonical: './' },
  robots: {
    index: true,
    follow: true,
  },
  // Default share card (LinkedIn, WhatsApp, Slack...). Articles override it with their own image.
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    siteName: 'GT Portugal',
    title: 'GT Portugal: Responsible Development + Production',
    description: 'For four decades, GT Portugal has manufactured outstanding garments for world-leading brands, combining creativity with reliable delivery capabilities.',
    images: [{ url: '/images/og/default.jpg', width: 1200, height: 630, alt: 'GT Portugal: Responsible Development + Production' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/og/default.jpg'],
  }
}

/** Company data for search engines (schema.org), built from the same settings the footer uses. */
function organizationJsonLd(settings, categories = []) {
  const sameAs = [settings.linkedinUrl].filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://gtportugal.com/#organization',
        name: 'GT Portugal',
        legalName: 'GT Portugal - Promoção de Exportações, Lda.',
        url: 'https://gtportugal.com',
        logo: 'https://gtportugal.com/apple-icon.png',
        image: 'https://gtportugal.com/images/og/default.jpg',
        description: 'Garment manufacturer in Portugal producing for world-leading brands.',
        slogan: 'Responsible Development + Production',
        email: settings.email,
        telephone: settings.phone,
        contactPoint: [{
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: settings.email,
          telephone: settings.phone,
          availableLanguage: ['en', 'pt'],
        }],
        // Only what the site itself states: products, certifications and the export focus.
        // (foundingDate / numberOfEmployees / more profiles go here once GT confirms the figures.)
        knowsAbout: [
          'Garment manufacturing',
          'Responsible textile development and production',
          'GOTS, BCI and OEKO-TEX certified products',
          ...categories.map((c) => c.title),
        ],
        areaServed: 'Worldwide',
        address: { '@type': 'PostalAddress', addressLocality: 'Matosinhos', addressRegion: 'Porto', addressCountry: 'PT' },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': 'https://gtportugal.com/#website',
        url: 'https://gtportugal.com',
        name: 'GT Portugal',
        publisher: { '@id': 'https://gtportugal.com/#organization' },
        inLanguage: 'en',
      },
    ],
  }
}

export default async function RootLayout({ children }) {
  const [settings, categories, sustainabilityLinks] = await Promise.all([getSiteSettings(), getCategories(), getSustainabilityLinks()])
  // The footer is a client component: send it only what it needs, not whole categories
  const footerCategories = categories.map(({ slug, title }) => ({ slug, title }))

  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Typekit font kit — used for --font-family-mono (Antarctican Mono) */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://p.typekit.net" />
        {/* Loaded without blocking the first paint: it is only needed for the small mono labels.
            The script adds the stylesheet as soon as the head is parsed; <noscript> keeps it working without JS. */}
        <link rel="preload" href="https://use.typekit.net/pab0gun.css" as="style" />
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){var l=document.createElement('link');l.rel='stylesheet';l.href='https://use.typekit.net/pab0gun.css';document.head.appendChild(l)})()",
          }}
        />
        <noscript>
          <link rel="stylesheet" href="https://use.typekit.net/pab0gun.css" />
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(settings, categories)).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>
        <Header links={settings.menuLinks} contactLabel={settings.contactButtonLabel} />
        <main style={{ paddingTop: 'var(--header-height)' }}>{children}</main>
        <Footer settings={settings} categories={footerCategories} sustainabilityLinks={sustainabilityLinks} />
        <FooterAnimations />
        <AttributionTracker />
      </body>
    </html>
  )
}
