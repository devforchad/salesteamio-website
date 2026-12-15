import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const ENDPOINT = 'https://n8n.salesteamio.com/webhook/website-contact'
const CORS = { 'access-control-allow-origin': '*' }
const send = (page: Page) => page.getByRole('button', { name: 'Send me my teardown' })

async function fillTeardown(page: Page) {
  await page.goto('/client-engine/')
  const form = page.locator('#teardown')
  await form.locator('[name="instagram"]').fill('testcreator')
  await form.locator('[name="followers"]').selectOption('50k–100k')
  await form.locator('[name="offer"]').fill('A mobility coaching program')
  await form.locator('[name="name"]').fill('Test Creator')
  await form.locator('[name="email"]').fill('creator@example.org')
  await form.locator('[name="consent"]').check()
}

test('client engine page loads with the offer, prices and guarantee', async ({ page }) => {
  await page.goto('/client-engine/')
  await expect(page).toHaveTitle('Client Engine | Sales Team IO')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('under a minute')
  for (const id of ['#loop', '#packages', '#proof', '#guarantee', '#faq', '#teardown']) await expect(page.locator(id)).toHaveCount(1)
  for (const price of ['$997', '$2,500', '$1,500', '$4,000']) await expect(page.locator('#packages').getByText(price, { exact: true })).toBeVisible()
  await expect(page.getByText('Most popular')).toHaveCount(0)
  await expect(page.locator('#packages').getByText('Recommended', { exact: true })).toBeVisible()
  await expect(page.locator('body')).toContainText('Live in 10 business days')
})

test('client engine page has no automatically detectable accessibility violations', async ({ page }) => {
  await page.goto('/client-engine/')
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('submitting with required fields empty sends no request', async ({ page }) => {
  let requests = 0
  await page.route(ENDPOINT, route => { requests++; return route.abort() })
  await page.goto('/client-engine/')
  await send(page).click()
  await expect(page.locator('#teardown input[name="instagram"]')).toHaveJSProperty('validity.valueMissing', true)
  expect(requests).toBe(0)
})

test('successful request maps fields, sends once and goes to the thanks page', async ({ page }) => {
  const bodies: Record<string, string>[] = []
  await page.route(ENDPOINT, async route => {
    bodies.push(route.request().postDataJSON())
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }), headers: CORS })
  })
  await fillTeardown(page)
  await send(page).click()
  await expect(page).toHaveURL(/\/client-engine\/thanks\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Got it')
  expect(bodies).toHaveLength(1)
  expect(bodies[0].company).toBe('@testcreator')
  expect(bodies[0].name).toBe('Test Creator')
  expect(bodies[0].message.startsWith('[Teardown request]')).toBe(true)
  expect(bodies[0].message).toContain('Followers: 50k–100k')
  expect(bodies[0].message).toContain('Bio link: none')
  expect(bodies[0].message).toContain('Problem: not given')
  expect(bodies[0].message).toContain('Consent: yes')
})

test('failed request keeps the form and shows the email fallback', async ({ page }) => {
  await page.route(ENDPOINT, route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: false }), headers: CORS }))
  await fillTeardown(page)
  await send(page).click()
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('wasn’t sent')
  await expect(alert.getByRole('link', { name: 'chad@salesteamio.com' })).toHaveAttribute('href', 'mailto:chad@salesteamio.com')
  await expect(page.locator('#teardown')).toHaveCount(1)
  await expect(page.locator('#teardown [name="instagram"]')).toHaveValue('testcreator')
  await expect(send(page)).toBeEnabled()
})

test('filled honeypot sends no request and goes to the thanks page', async ({ page }) => {
  let requests = 0
  await page.route(ENDPOINT, route => { requests++; return route.abort() })
  await fillTeardown(page)
  await page.locator('[name="website"]').evaluate(input => { (input as HTMLInputElement).value = 'spam.example' })
  await send(page).click()
  await expect(page).toHaveURL(/\/client-engine\/thanks\/$/)
  expect(requests).toBe(0)
})

test('thanks page has the next steps, no form, and is noindex', async ({ page }) => {
  await page.goto('/client-engine/thanks/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Got it')
  await expect(page.locator('form')).toHaveCount(0)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  await expect(page.getByRole('link', { name: 'Watch the AI setter demo' })).toHaveAttribute('href', /demo\.salesteamio\.com/)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('every demo link says demo', async ({ page }) => {
  await page.goto('/client-engine/')
  const links = page.locator('a[href*="demo.salesteamio.com"]')
  expect(await links.count()).toBe(3)
  for (const text of await links.allTextContents()) expect(text).toMatch(/demo/i)
})

test('no horizontal overflow on mobile', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'mobile-only behavior')
  await page.goto('/client-engine/')
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('there is no floating CTA bar on a phone; the shared header carries the way home', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'mobile-only behavior')
  await page.goto('/client-engine/')
  await expect(page.locator('.sticky-bar, .sticky-cta')).toHaveCount(0)
  await page.locator('#teardown').evaluate(el => el.scrollIntoView())
  await expect(page.locator('header.site-header')).toBeInViewport()
  const fixed = await page.evaluate(() => [...document.querySelectorAll('body *:not(.skip)')].filter(el => getComputedStyle(el).position === 'fixed' && el.getBoundingClientRect().height > 0).map(el => el.className))
  expect(fixed).toEqual([])
})

test('the teardown form sits below the sticky header when reached by its anchor', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/client-engine/#teardown')
  await expect.poll(() => page.locator('#teardown h2').evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(64)
})

test('home page links to the client engine page', async ({ page }, testInfo) => {
  await page.goto('/')
  await expect(page.locator('footer.site-footer').getByRole('link', { name: 'Client Engine' })).toHaveAttribute('href', '/client-engine/')
  const header = page.locator('header.site-header')
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(header.locator('#site-menu').getByRole('link', { name: 'Client Engine' })).toHaveAttribute('href', '/client-engine/')
  } else {
    await expect(header.locator('nav[aria-label="Offers"]').getByRole('link', { name: 'Client Engine' })).toHaveAttribute('href', '/client-engine/')
  }
})
