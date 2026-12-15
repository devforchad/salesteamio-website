// DOM tests skipped while SHOW_DEMOS is false in src/main.tsx; un-skip when the section returns.
import { expect, test } from '@playwright/test'
import { readFileSync, statSync } from 'node:fs'

test.skip('the public demos section shows only the Pitton demo, driven by one data array', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('#demos article')
  await expect(cards).toHaveCount(1)
  const card = cards.first()
  await expect(card.getByRole('link').first()).toHaveAttribute('href', 'https://demo.salesteamio.com/pitton/')
  await expect(card).toContainText('Standing herb garden storefront')
  await expect(card).toContainText('Demo storefront and request flow')
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/K\.M\. Marine|Resurgence|Jamie|PureRay|Power Wash/)
  await expect(page.locator('a[href*="kmmarine"], a[href*="rehab"], a[href*="jamie"]')).toHaveCount(0)
})

test.skip('the Pitton thumbnail is a real 4:3 WebP under 60 KB with intrinsic size and alt', async ({ page }) => {
  const file = new URL('../public/assets/demo-pitton.webp', import.meta.url)
  expect(statSync(file).size).toBeLessThanOrEqual(60 * 1024)
  const b = readFileSync(file)
  expect(b.subarray(0, 4).toString()).toBe('RIFF')
  expect(b.subarray(8, 12).toString()).toBe('WEBP')

  await page.goto('/')
  const img = page.locator('#demos article img')
  await img.scrollIntoViewIfNeeded()
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0)
  const dims = await img.evaluate((i: HTMLImageElement) => ({ w: i.naturalWidth, h: i.naturalHeight, aw: i.width, ah: i.height, lazy: i.loading, alt: i.alt, fit: getComputedStyle(i).objectFit, attrW: i.getAttribute('width'), attrH: i.getAttribute('height') }))
  expect(dims.w / dims.h).toBeCloseTo(4 / 3, 2)
  expect(dims.attrW && dims.attrH).toBeTruthy()
  expect(dims.lazy).toBe('lazy')
  expect(dims.alt.length).toBeGreaterThan(20)
  expect(dims.fit).toBe('cover')
  const box = (await img.boundingBox())!
  expect(box.width / box.height).toBeCloseTo(4 / 3, 1)
})

test('the refresh script exists and is configured for the Pitton demo', () => {
  const script = readFileSync(new URL('../scripts/demo-thumbs.mjs', import.meta.url), 'utf8')
  expect(script).toContain('https://demo.salesteamio.com/pitton/')
  expect(script).toMatch(/width: 1200/)
  expect(script).toMatch(/height: 900/)
  expect(script).toContain('public/assets')
})

test.skip('a single demo renders as a horizontal feature card from 768px with a visible Open the demo button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const card = page.locator('#demos article')
  const img = card.locator('img')
  const body = card.locator('.demo-body')
  const [ib, bb, cb] = [(await img.boundingBox())!, (await body.boundingBox())!, (await card.boundingBox())!]
  expect(ib.x).toBeLessThan(bb.x)
  expect(ib.width / cb.width).toBeGreaterThan(0.54)
  expect(ib.width / cb.width).toBeLessThan(0.62)
  const title = card.locator('h3')
  expect((await title.boundingBox())!.height).toBeLessThan(56)
  const open = card.getByRole('link', { name: /Open the demo/ })
  await expect(open).toBeVisible()
  await expect(open).toHaveAttribute('target', '_blank')
  await expect(open).toHaveAttribute('rel', /noopener/)
  expect((await open.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await page.setViewportSize({ width: 390, height: 800 })
  await expect(open).toBeHidden()
})
