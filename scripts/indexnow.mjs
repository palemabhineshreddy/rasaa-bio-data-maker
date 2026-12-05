// Tells Bing (and other IndexNow engines: Yandex, Seznam, Naver) about every page in the sitemap,
// so new or changed pages are picked up in days rather than weeks. Google does not use IndexNow.
// Run after a deploy that adds or renames pages:  npm run indexnow
// The key file site/<key>.txt is served at https://theweddinglabs.com/<key>.txt (it proves we own the site).
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const HOST = 'theweddinglabs.com'
const siteDir = fileURLToPath(new URL('../site/', import.meta.url))
const keyFile = readdirSync(siteDir).find(f => /^[a-f0-9]{32}\.txt$/.test(f))
if (!keyFile) throw new Error('indexnow: no site/<32-hex-key>.txt key file')
const key = readFileSync(siteDir + keyFile, 'utf8').trim()

// Live sitemap = exactly what is deployed
const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()).filter(u => new URL(u).host === HOST)
if (!urls.length) throw new Error('indexnow: sitemap has no URLs')

// The key file must be live before engines will accept the list
const check = await fetch(`https://${HOST}/${keyFile}`)
if (!check.ok || (await check.text()).trim() !== key) throw new Error(`indexnow: https://${HOST}/${keyFile} is not live yet (deploy first)`)

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList: urls }),
})
// 200 = accepted, 202 = accepted (key check pending); anything else is a problem
console.log(`IndexNow: ${urls.length} URLs → HTTP ${res.status} ${res.statusText}`, res.ok ? '' : await res.text())
if (!res.ok) process.exit(1)
