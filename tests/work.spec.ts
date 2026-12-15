import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('/work/ lists every portfolio site with a working thumbnail and button', async ({ page }) => {
  await page.goto('/work/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  const sites: [string, string][] = [
    ['Florida Water Company', 'https://myfloridawatercompany.com/'],
    ['K.M. Marine Detailing', 'https://demo.salesteamio.com/kmmarine/'],
    ['Pitton Woodworks', 'https://demo.salesteamio.com/pitton/'],
    ['Resurgence Rehab & Performance', 'https://demo.salesteamio.com/rehab/quiz.html?clean=1'],
    ['Sales Team IO', 'https://salesteamio.com/'],
    ['PVB Modern Wellness demo', 'https://demo.salesteamio.com/pvb-site/v2/?theme=light'],
  ]
  for (const [name, href] of sites) {
    const heading = page.getByRole('heading', { level: 2, name })
    await expect(heading).toBeVisible()
    const card = heading.locator('xpath=ancestor::*[contains(concat(" ",@class," ")," w-card ") or contains(concat(" ",@class," ")," w-feature ")][1]')
    await expect(card.locator('a.w-btn').first()).toHaveAttribute('href', href)
    const img = card.locator('img').first()
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(0)
  }
  const pvbButtons = page.locator('.w-feature a.w-btn')
  await expect(pvbButtons).toHaveCount(1)
  await expect(pvbButtons).toHaveText(/^Open your demo/)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('/work/ is not linked from the home page nav or the sitemap', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('a[href="/work/"]')).toHaveCount(0)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).not.toContain('/work/')
})
