// Post-build: lays out dist/ as the whole theweddinglabs.com site.
//   dist/                 umbrella home (site/) + files for the whole domain
//   dist/biodata/         the Bandhan app (vite build, base /biodata/) and its SEO pages
//   dist/blog/            guides (from public/blog)
//   dist/sitemap.xml, robots.txt, llms.txt   moved up from dist/biodata/
import { cpSync, renameSync, readFileSync, writeFileSync, existsSync } from 'node:fs'

const DIST = new URL('../dist/', import.meta.url)
const APP = new URL('biodata/', DIST)

for (const name of ['blog', 'sitemap.xml', 'robots.txt', 'llms.txt']) {
  const from = new URL(name, APP)
  if (!existsSync(from)) throw new Error(`postbuild-site: missing dist/biodata/${name}`)
  renameSync(from, new URL(name, DIST))
}

cpSync(new URL('../site/', import.meta.url), DIST, { recursive: true })

// The umbrella home page goes first in the sitemap
const sitemapPath = new URL('sitemap.xml', DIST)
const today = new Date().toISOString().slice(0, 10)
let sitemap = readFileSync(sitemapPath, 'utf8')
const firstUrl = sitemap.indexOf('<url>')
if (firstUrl === -1) throw new Error('postbuild-site: sitemap has no <url>')
sitemap = sitemap.slice(0, firstUrl) + `<url>
    <loc>https://theweddinglabs.com/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  ` + sitemap.slice(firstUrl)
writeFileSync(sitemapPath, sitemap)

console.log('Site laid out: / (home), /biodata/ (app), /blog/')
