// Regenerate the /pvbmodernwellness/ page thumbnails from the live sites.
// Usage (from repo root): node scripts/work-thumbs.mjs
// Needs Playwright (devDependency) and ffmpeg with libwebp on PATH.
// Captures each homepage at 1280x800 (2x), hides floating overlays (demo badges,
// drawers, chat pills) so the thumbnail shows the page itself, writes public/pvbmodernwellness/<slug>.webp (1280x800).
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const SITES = [
  ['florida-water', 'https://myfloridawatercompany.com/'],
  ['km-marine', 'https://demo.salesteamio.com/kmmarine/'],
  ['pitton', 'https://demo.salesteamio.com/pitton/'],
  ['resurgence', 'https://demo.salesteamio.com/rehab/quiz.html?clean=1'],
  ['sales-team-io', 'https://salesteamio.com/'],
  ['pvb', 'https://demo.salesteamio.com/pvb-site/v2/?theme=light'],
]

mkdirSync('public/pvbmodernwellness', { recursive: true })
const browser = await chromium.launch()
for (const [slug, url] of SITES) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await page.waitForTimeout(4000)
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el)
      if (cs.position === 'fixed' && !/^(header|nav)$/i.test(el.tagName) && el.getBoundingClientRect().top > 60) el.style.setProperty('display', 'none', 'important')
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(400)
  const png = `public/pvbmodernwellness/${slug}.png`
  await page.screenshot({ path: png })
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-vf', 'scale=1280:-1', '-c:v', 'libwebp', '-quality', '72', `public/pvbmodernwellness/${slug}.webp`])
  rmSync(png)
  console.log('ok', slug)
  await page.close()
}
await browser.close()
