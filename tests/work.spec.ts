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
  await expect(page.locator('a[href*="pvb"]')).toHaveCount(0)
  await expect(page.getByText('PVB', { exact: false })).toHaveCount(0)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('/work/ is not linked from the main site or the sitemap', async ({ page, request }) => {
  for (const path of ['/', '/client-engine/', '/kit/']) {
    await page.goto(path)
    await expect(page.locator('a[href="/work/"], a[href*="/work/"]'), path).toHaveCount(0)
  }
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect(sitemap).not.toContain('pvb')
  expect(sitemap).not.toContain('/work/')
})

test('/work/ stands alone: no main-site menu, nav links or shared footer', async ({ page }) => {
  await page.goto('/work/')
  await expect(page.locator('header.site-header')).toBeVisible()
  await expect(page.locator('header.site-header a')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open menu' })).toHaveCount(0)
  await expect(page.locator('footer.site-footer')).toHaveCount(0)
  await expect(page.locator('footer.c-foot').getByRole('link', { name: 'chad@salesteamio.com' })).toHaveAttribute('href', 'mailto:chad@salesteamio.com')
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://salesteamio.com/work/')
})
