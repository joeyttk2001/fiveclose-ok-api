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
