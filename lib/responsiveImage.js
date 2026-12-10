/**
 * srcSet for full-bleed hero images, so phones download a small version instead of the
 * 1920px one (hero images are the Largest Contentful Paint on most pages).
 *
 *  - Sanity CDN URLs: the CDN resizes on request, so we ask for several widths.
 *  - Static hero files in /images/heroes: matching `-w800` / `-w1280` copies live next to them.
 *  - Anything else: no srcSet (the browser just uses `src`).
 */
const SANITY_IMAGES = 'https://cdn.sanity.io/images/'
const WIDTHS = [640, 960, 1280, 1920]

export function responsiveSrcSet(src) {
  if (!src || typeof src !== 'string') return undefined

  if (src.startsWith(SANITY_IMAGES)) {
    try {
      const url = new URL(src)
      const max = Number(url.searchParams.get('w')) || WIDTHS[WIDTHS.length - 1]
      const widths = [...WIDTHS.filter((w) => w < max), max]
      return widths
        .map((w) => {
          url.searchParams.set('w', String(w))
          return `${url.toString()} ${w}w`
        })
        .join(', ')
    } catch {
      return undefined
    }
  }

  const m = /^(\/images\/heroes\/(?:about|textiles|sustainability))\.webp$/.exec(src)
  if (m) return `${m[1]}-w800.webp 800w, ${m[1]}-w1280.webp 1280w, ${src} 2000w`

  return undefined
}
