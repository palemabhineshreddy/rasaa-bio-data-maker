// Carries a saved draft from bandhan.app to theweddinglabs.com/biodata/ when the site moves.
//
// Browsers keep localStorage per domain, so the new domain cannot read a draft saved on bandhan.app.
// While bandhan.app is still live, the app sets a `bandhan_draft` cookie when a draft exists.
// After the move, bandhan.app's edge redirect sends visitors with that cookie to /migrate.html
// (redirect/migrate.html), which reads the draft and opens the new site with `#import=<data>`.
// The data travels in the URL fragment, which browsers never send to any server.

export const LS_KEY = 'bandhan_biodata_v1'
const LANG_KEY = 'bandhan_lang'
const COOKIE = 'bandhan_draft'

function fromBase64Url(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

// Run once before the app renders. Never overwrites a draft already saved on this domain.
export function importDraftFromHash() {
  try {
    const m = window.location.hash.match(/^#import=([A-Za-z0-9_-]+)$/)
    if (!m) return
    const { d, l } = JSON.parse(fromBase64Url(m[1]))
    if (d && typeof d === 'object' && !localStorage.getItem(LS_KEY)) localStorage.setItem(LS_KEY, JSON.stringify(d))
    if (typeof l === 'string' && !localStorage.getItem(LANG_KEY)) localStorage.setItem(LANG_KEY, l)
  } catch {
    // A broken or tampered link just opens the app without a draft
  } finally {
    if (window.location.hash.startsWith('#import=')) {
      history.replaceState(history.state, '', window.location.pathname + window.location.search)
    }
  }
}

// On bandhan.app only: mark browsers that hold a draft, so the redirect can hand it over.
export function markDraftCookie() {
  try {
    if (!/(^|\.)bandhan\.app$/.test(window.location.hostname)) return
    const has = !!localStorage.getItem(LS_KEY)
    document.cookie = has
      ? `${COOKIE}=1; Max-Age=63072000; Path=/; Secure; SameSite=Lax`
      : `${COOKIE}=; Max-Age=0; Path=/; Secure; SameSite=Lax`
  } catch {}
}
