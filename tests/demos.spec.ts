import { expect, test } from '@playwright/test'
import { readFileSync, statSync } from 'node:fs'

test('the public demos section shows only the Pitton demo, driven by one data array', async ({ page }) => {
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

test('the Pitton thumbnail is a real 4:3 WebP under 60 KB with intrinsic size and alt', async ({ page }) => {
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
