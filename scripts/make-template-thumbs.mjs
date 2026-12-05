// Pre-renders a small picture of every design (its sample biodata) into public/template-thumbs/.
// Small template previews show these images instead of drawing 19 full biodatas live, which was slow on phones.
// Run after changing a template or a sample:  npm run thumbs   (needs cwebp: brew install webp)
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = fileURLToPath(new URL('../public/template-thumbs/', import.meta.url))
const WIDTHS = [160, 320]   // 2× of the small (≤ 96px) and large (160px) previews
const tmp = join(tmpdir(), 'bandhan-thumbs')
mkdirSync(OUT, { recursive: true }); mkdirSync(tmp, { recursive: true })

const server = await createServer({ configFile: fileURLToPath(new URL('../vite.config.js', import.meta.url)), server: { port: 5199 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 1200 }, deviceScaleFactor: 1 })
  await page.goto('http://localhost:5199/biodata/scripts/thumbs/index.html')
  await page.waitForFunction(() => window.__THUMB_IDS__ && document.querySelectorAll('[data-tpl]').length === window.__THUMB_IDS__.length)
  await page.evaluate(() => document.fonts.ready)
  // wait until every sample photo has loaded
  await page.waitForFunction(() => [...document.querySelectorAll('[style*="background-image"]')].every(el => {
    const url = getComputedStyle(el).backgroundImage.match(/url\("?(.*?)"?\)/)?.[1]
    if (!url) return true
    const img = new Image(); img.src = url; return img.complete
  }), null, { timeout: 30000 })
  await page.waitForTimeout(500)
  const ids = await page.evaluate(() => window.__THUMB_IDS__)
  for (const id of ids) {
    const png = join(tmp, `${id}.png`)
    // The A4 page area: 760 wide, cropped to A4 proportions so every thumbnail has the same shape
    // Page coordinates + fullPage: no scrolling (the app's smooth scroll would move it mid-capture)
    const box = await page.locator(`[data-tpl="${id}"]`).evaluate(n => {
      const r = n.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, h: r.height }
    })
    await page.screenshot({ path: png, fullPage: true, clip: { x: box.x, y: box.y, width: 760, height: Math.min(box.h, Math.round(760 * 1.414)) } })
    for (const w of WIDTHS) {
      const out = join(OUT, `${id}-${w}.webp`)
      execFileSync('cwebp', ['-quiet', '-q', '78', '-resize', String(w), '0', png, '-o', out])
    }
    console.log(id, WIDTHS.map(w => Math.round(statSync(join(OUT, `${id}-${w}.webp`)).size / 1024) + 'KB').join(' '))
  }
} finally {
  await browser.close(); await server.close(); rmSync(tmp, { recursive: true, force: true })
}
