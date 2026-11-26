// Send one "I'm OK" to FiveClose. Node 18 or newer, no dependencies.
//   FIVECLOSE_KEY=fco_... node examples/node.mjs
// Set FIVECLOSE_BASE=https://fiveclose-staging.web.app to try it on staging.

const BASE = process.env.FIVECLOSE_BASE ?? 'https://fiveclose.com'

/**
 * Tells FiveClose the person is OK.
 * Returns 'sent', 'removed' (the person disconnected you: delete the key, don't retry) or 'later' (retry with backoff).
 */
export async function sendOk(key, { base = BASE, signal } = {}) {
  let res
  try {
    res = await fetch(`${base}/api/v1/ok`, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, signal })
  } catch {
    return 'later' // network error
  }
  if (res.ok) return 'sent'
  const body = await res.json().catch(() => ({}))
  if (res.status === 401 || body.code === 'invalid_key') return 'removed'
  return 'later' // 429 (see Retry-After), 5xx
}

/**
 * Reports a fall (the key needs the "falls" permission). Retries quickly: the circle can only be told once FiveClose
 * has it. Returns 'sent', 'removed', 'not-allowed' or 'later'.
 */
export async function sendFall(key, { at = new Date(), tz, base = BASE, tries = 6 } = {}) {
  for (let i = 0; i < tries; i++) {
    let res = null
    try {
      res = await fetch(`${base}/api/v1/fall`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ at: at.toISOString(), ...(tz ? { tz } : {}) }),
      })
    } catch {}
    if (res?.ok) return 'sent'
    if (res?.status === 401) return 'removed'
    if (res?.status === 403) return 'not-allowed'
    if (res && res.status < 500 && res.status !== 429) return 'later'
    await new Promise((r) => setTimeout(r, 30_000))
  }
  return 'later'
}

/** True when the key is still connected; use it when the person pastes a key. */
export async function checkKey(key, { base = BASE } = {}) {
  const res = await fetch(`${base}/api/v1/key`, { headers: { Authorization: `Bearer ${key}` } })
  if (!res.ok) return { valid: false }
  return res.json() // { valid: true, name }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('node.mjs')) {
  const key = process.env.FIVECLOSE_KEY
  if (!key) {
    console.error('Set FIVECLOSE_KEY to a key made in FiveClose.')
    process.exit(1)
  }
  console.log('key:', await checkKey(key))
  console.log('signal:', await sendOk(key))
}
