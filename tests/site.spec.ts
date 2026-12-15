import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const ENDPOINT = 'https://n8n.salesteamio.com/webhook/website-contact'
const CORS = { 'access-control-allow-origin': '*' }
const ok = { status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, message: 'Sent' }), headers: CORS }
const rejected = { status: 200, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Rejected' }), headers: CORS }

async function fillContact(page: Page) {
  await page.goto('/#contact')
  const form = page.locator('#contact form')
  await form.locator('[name="name"]').fill('Test Visitor')
  await form.locator('[name="email"]').fill('visitor@example.org')
  await form.locator('[name="company"]').fill('Example Co')
  await form.locator('[name="message"]').fill('Our handoffs need attention.')
}

const submitContact = (page: Page) => page.locator('#contact').getByRole('button', { name: /Send to Chad|Sending/ })

test('renders the redesigned home page in the briefed order with the selected copy', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Sales Team IO · Chad Pitton · CRM, lead routing and sales automation')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every lead needs an owner. Every follow-up needs a system.')
  await expect(page.locator('#top .eyebrow')).toHaveText('CRM · LEAD ROUTING · SALES AUTOMATION')
  await expect(page.locator('#top .lede')).toHaveText('I’m Chad Pitton. I build the CRM, routing, follow-up and reporting that keep your sales team moving—and make sure a person knows when to step in.')
  await expect(page.locator('#top').getByRole('link', { name: 'Tell Chad what’s breaking' })).toHaveAttribute('href', '#contact')
  await expect(page.locator('#top').getByRole('link', { name: 'See the work' })).toHaveAttribute('href', '#work')

  const ids = await page.locator('main > section').evaluateAll(els => els.map(el => el.id))
  expect(ids).toEqual(['top', 'problems', 'services', 'work', 'method', 'about', 'contact'])
  const headings = [
    ['problems', 'Where good leads get stuck.'],
    ['services', 'What I can build with you.'],
    ['work', 'Working systems, not a slide deck.'],
    ['method', 'Map it. Build it. Make it yours.'],
    ['about', 'The person who scopes it builds it.'],
    ['contact', 'Tell me where the handoff breaks.'],
  ]
  for (const [id, name] of headings) await expect(page.locator(`#${id} h2`)).toHaveText(name)
  await expect(page.locator('footer.site-footer')).toBeVisible()
})

test('the hero shows a labelled, static, figure-free illustration of the handoff', async ({ page }) => {
  await page.goto('/')
  const diagram = page.locator('#top .handoff')
  await expect(diagram).toContainText('Illustrative handoff')
  const steps = await diagram.locator('li').allTextContents()
  expect(steps.map(s => s.replace(/\s+/g, ' ').trim())).toEqual([
    'Inquiry', 'Captured in CRM', 'Owner assigned', 'Follow-up queued', 'Exception to Chad / your team',
  ])
  await expect(diagram).toContainText('The workflow is tailored to your tools and sales process.')
  expect(await diagram.innerText()).not.toMatch(/\d/)
  await expect(page.locator('#top')).toContainText('Build in your tools · Test the edge cases · Leave a playbook')
})

test('problems and services carry the briefed cards, tool line and shared CTA', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#problems article')).toHaveCount(3)
  for (const t of ['No clear owner', 'Follow-up lives in heads', 'Numbers don\'t reconcile', 'Routing rules', 'Automated next actions', 'Traceable reporting']) {
    await expect(page.locator('#problems')).toContainText(t)
  }
  await expect(page.locator('#services article')).toHaveCount(4)
  for (const t of ['CRM foundations', 'Lead-to-rep handoffs', 'AI and automation', 'Reporting and portals']) {
    await expect(page.locator('#services h3', { hasText: t })).toBeVisible()
  }
  for (const card of await page.locator('#services article').all()) await expect(card.locator('li')).toHaveCount(2)
  await expect(page.locator('#services')).toContainText('Close · HubSpot · GoHighLevel · n8n · Zapier · Stripe')
  await expect(page.locator('#services')).toContainText('Need the site as well? I build lead-capture websites for local service businesses and connect the form to what happens next.')
  await expect(page.locator('#services').getByRole('link', { name: 'Tell Chad what’s breaking' })).toHaveAttribute('href', '#contact')
})

test('selected work states the Supple Warriors claim exactly and links the demo', async ({ page }) => {
  await page.goto('/')
  const work = page.locator('#work')
  await expect(work.locator('article')).toHaveCount(3)
  await expect(work.locator('article').first()).toContainText('I run Supple Warriors’ sales systems and built their AI setter.')
  await expect(work).toContainText('I connect Close and Stripe for payment-linked attribution and built an AI SMS setter that hands conversations to a person when needed.')
  await expect(work.getByRole('link', { name: /Try the AI setter demo/ })).toHaveAttribute('href', 'https://demo.salesteamio.com/supple-warriors-sms-agent')
  await expect(work).toContainText('Production-instruction AI model; example conversations use fictional leads.')
  await expect(work).toContainText('Business lending')
  await expect(work).toContainText('Sales floor')
  expect(await work.innerText()).not.toMatch(/built their funnel/i)
})

test('method has the four steps and no fixed timeline', async ({ page }) => {
  await page.goto('/')
  const steps = page.locator('#method ol > li')
  await expect(steps).toHaveCount(4)
  for (const t of ['Trace the real lead', 'Agree on the rules', 'Build and test', 'Hand over and improve', 'Process map', 'System blueprint', 'Tested workflow', 'Operating playbook']) {
    await expect(page.locator('#method')).toContainText(t)
  }
  await expect(page.locator('#method')).toContainText('Scope and ongoing support are agreed for each project.')
})

test('about uses a typographic panel, not a portrait, and keeps the original contact links', async ({ page }) => {
  await page.goto('/')
  const about = page.locator('#about')
  await expect(about).toContainText('Based in Florida · US Eastern time')
  await expect(about.locator('img')).toHaveCount(0)
  await expect(about.getByRole('link', { name: 'chad@salesteamio.com' })).toHaveAttribute('href', 'mailto:chad@salesteamio.com')
  await expect(about.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://linkedin.com/in/chadpitton')
})

test('retired content and motifs are gone from the home page', async ({ page }) => {
  await page.goto('/')
  const text = await page.locator('body').innerText()
  for (const gone of ['under a minute', '50 hrs', 'MIT', 'within one business day', 'Jamie', 'Crafted Coffee']) expect(text).not.toContain(gone)
  await expect(page.locator('a[href*="jamie"]')).toHaveCount(0)
  await expect(page.locator('.desk, .sheet, .tabs, .masthead, .colophon, .quick')).toHaveCount(0)
})

test('contact form validates required fields', async ({ page }) => {
  await page.goto('/#contact')

  await submitContact(page).click()
  await expect(page.locator('#contact input[name="name"]')).toHaveJSProperty('validity.valueMissing', true)
})

test('successful contact submission posts to the n8n endpoint and replaces the form', async ({ page }) => {
  let requests = 0
  await page.route(ENDPOINT, async route => {
    requests++
    expect(route.request().postDataJSON()).toMatchObject({
      name: 'Test Visitor', email: 'visitor@example.org', company: 'Example Co', message: 'Our handoffs need attention.',
    })
    await route.fulfill(ok)
  })
  await fillContact(page)
  await submitContact(page).click()
  await expect(page.locator('#contact').getByRole('heading', { name: 'Thanks for reaching out.' })).toBeVisible()
  await expect(page.locator('#contact')).toContainText('I’ll follow up by email.')
  await expect(page.locator('#contact form')).toHaveCount(0)
  expect(requests).toBe(1)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

test('failed contact submission retains the form and exposes the email fallback', async ({ page }) => {
  await page.route(ENDPOINT, route => route.fulfill(rejected))
  await fillContact(page)
  await submitContact(page).click()
  const alert = page.locator('#contact').getByRole('alert')
  await expect(alert).toContainText('wasn’t sent')
  await expect(alert.getByRole('link', { name: 'chad@salesteamio.com' })).toHaveAttribute('href', 'mailto:chad@salesteamio.com')
  await expect(page.locator('#contact [name="name"]')).toHaveValue('Test Visitor')
  await expect(page.locator('#contact [name="message"]')).toHaveValue('Our handoffs need attention.')
  await expect(submitContact(page)).toBeEnabled()
})

test('submitting prevents double submit', async ({ page }) => {
  let requests = 0
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route(ENDPOINT, async route => {
    requests++
    await pending
    await route.fulfill(ok)
  })
  await fillContact(page)
  await submitContact(page).click()
  await expect(page.locator('#contact').getByRole('button', { name: 'Sending…' })).toBeDisabled()
  await page.locator('#contact form').evaluate(form => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  expect(requests).toBe(1)
  release()
  await expect(page.getByRole('heading', { name: 'Thanks for reaching out.' })).toBeVisible()
  expect(requests).toBe(1)
})

test('honeypot discards without a network request', async ({ page }) => {
  let requests = 0
  await page.route(ENDPOINT, route => { requests++; return route.abort() })
  await fillContact(page)
  await page.locator('#contact [name="website"]').evaluate(input => { (input as HTMLInputElement).value = 'spam.example' })
  await submitContact(page).click()
  await expect(page.getByRole('heading', { name: 'Thanks for reaching out.' })).toBeVisible()
  expect(requests).toBe(0)
})

test('there is no second form above the fold: the contact form is the only one', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('form')).toHaveCount(1)
  await expect(page.locator('#contact form')).toHaveCount(1)
  await expect(page.locator('#contact form .form-honeypot input[name="website"]')).toHaveCount(1)
  for (const [label, name] of [['Name', 'name'], ['Work email', 'email'], ['What needs attention?', 'message']]) {
    await expect(page.locator('#contact').getByLabel(label)).toHaveAttribute('name', name)
  }
  await expect(page.locator('#contact').getByLabel(/Company/)).toHaveAttribute('name', 'company')
  await expect(page.locator('#contact').getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/')
  expect(await page.locator('#contact').innerText()).not.toMatch(/business day|hour/i)
})

test('has no automatically detectable accessibility violations', async ({ page }) => {
  await page.goto('/')
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations).toEqual([])
})

test('the demos section is hidden from the home page for now', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#demos')).toHaveCount(0)
  await expect(page.getByText('Try the kind of work I build.')).toHaveCount(0)
})
