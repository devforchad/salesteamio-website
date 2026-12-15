// Refresh the homepage demo thumbnails from the live, published demo pages.
// Usage (from repo root): node scripts/demo-thumbs.mjs [slug ...]
// Needs Playwright (devDependency) and ffmpeg with libwebp on PATH.
// For each entry: opens the page at a 1200x900 viewport, screenshots exactly that
// frame (no full-page capture), scales it to 800x600 (4:3) and writes a WebP under
// public/assets/, lowering quality until it is at most 60 KB. A page that cannot be
// reached leaves the existing thumbnail untouched and exits non-zero: nothing is faked.
// Keep this list in step with the `demos` array in src/main.tsx.
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, statSync } from 'node:fs'

const DEMOS = [
  { slug: 'pitton', url: 'https://demo.salesteamio.com/pitton/', out: 'public/assets/demo-pitton.webp' },
]
const MAX_BYTES = 60 * 1024
const only = process.argv.slice(2)

mkdirSync('public/assets', { recursive: true })
const browser = await chromium.launch()
let failed = 0
for (const demo of DEMOS.filter(d => !only.length || only.includes(d.slug))) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 })
  const png = `${demo.out}.tmp.png`
  try {
    const response = await page.goto(demo.url, { waitUntil: 'networkidle', timeout: 60000 })
    if (!response || !response.ok()) throw new Error(`HTTP ${response?.status()}`)
    await page.evaluate(() => document.fonts.ready)
    // Hide floating overlays (demo ribbons, chat pills) so the thumbnail shows the page itself.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el)
        if (cs.position === 'fixed' && !/^(header|nav)$/i.test(el.tagName) && el.getBoundingClientRect().top > 60) el.style.setProperty('display', 'none', 'important')
      }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(500)
    await page.screenshot({ path: png, clip: { x: 0, y: 0, width: 1200, height: 900 } })
    for (const quality of [80, 70, 60, 50, 40, 30]) {
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-vf', 'scale=800:600:flags=lanczos', '-c:v', 'libwebp', '-quality', String(quality), demo.out])
      if (statSync(demo.out).size <= MAX_BYTES) break
    }
    const size = statSync(demo.out).size
    if (size > MAX_BYTES) throw new Error(`${demo.out} is ${size} bytes, over the ${MAX_BYTES} budget`)
    console.log(`ok ${demo.slug}: ${demo.out} (${(size / 1024).toFixed(1)} KB)`)
  } catch (error) {
    failed++
    console.error(`FAILED ${demo.slug}: ${error.message}`)
  } finally {
    rmSync(png, { force: true })
    await page.close()
  }
}
await browser.close()
process.exit(failed ? 1 : 0)
