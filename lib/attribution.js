/**
 * Where a visitor came from, kept for the contact form (first touch of the browser session).
 *
 * Stored in sessionStorage only (it disappears when the tab closes; no cookie, nothing is
 * sent anywhere until the visitor submits the contact form). Only UTM parameters, the referring
 * HOST and the landing path are kept, never full referrer URLs or query strings.
 *
 * If a consent banner is added later, gate captureAttribution() on the visitor's consent.
 */
const KEY = 'gt_attribution'
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']

export function captureAttribution() {
  try {
    if (sessionStorage.getItem(KEY)) return // the first page of the session wins
    const params = new URLSearchParams(window.location.search)
    const data = { landingPage: window.location.pathname.slice(0, 200) }
    UTM.forEach((k) => {
      const v = params.get(k)
      if (v) data[k] = v.slice(0, 200)
    })
    if (document.referrer) {
      const host = new URL(document.referrer).hostname
      if (host && host !== window.location.hostname) data.referrer = host.slice(0, 200)
    }
    sessionStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // storage blocked or odd referrer: attribution is optional
  }
}

export function readAttribution() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}
