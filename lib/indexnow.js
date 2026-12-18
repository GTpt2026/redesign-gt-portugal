/**
 * IndexNow (Bing, Yandex, Seznam, Naver...): tells search engines a URL changed, so new and edited
 * pages are picked up in minutes instead of days. The key is public by design: it is also served
 * at /<key>.txt (public/) to prove that we own the site. Google does not use IndexNow.
 */
export const INDEXNOW_KEY = 'b43b855eb320bec7b4389b7ff464284e'
export const SITE = 'https://gtportugal.com'

export async function submitToIndexNow(paths) {
  const urlList = [...new Set(paths)].filter((p) => typeof p === 'string' && p.startsWith('/')).map((p) => `${SITE}${p === '/' ? '' : p}`)
  if (!urlList.length) return { ok: false, submitted: 0, status: 0 }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'gtportugal.com', key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList }),
  })
  // 200 = received, 202 = received and the key is still being validated
  return { ok: res.status === 200 || res.status === 202, submitted: urlList.length, status: res.status }
}
