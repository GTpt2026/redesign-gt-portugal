import Link from 'next/link'
import styles from './Breadcrumbs.module.css'

const BASE = 'https://gtportugal.com'

/** schema.org BreadcrumbList for the same trail the page shows (the last item has no URL, as Google allows). */
function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
      ...items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 2,
        name: item.label,
        ...(item.href && i < items.length - 1 ? { item: `${BASE}${item.href}` } : {}),
      })),
    ],
  }
}

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className={styles.nav}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(items)).replace(/</g, '\\u003c') }}
      />
      <div className="container">
        <ol className={styles.list}>
          <li className={styles.item}>
            <Link href="/" className={styles.link} aria-label="Home">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
              </svg>
            </Link>
          </li>
          {items.map((item, i) => (
            <li key={item.label} className={styles.item}>
              <span className={styles.sep} aria-hidden="true">/</span>
              {item.href && i < items.length - 1
                ? <Link href={item.href} className={styles.link}>{item.label}</Link>
                : <span className={styles.current} aria-current="page">{item.label}</span>
              }
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
