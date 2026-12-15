import { expect, test } from '@playwright/test'
import { ROUTES } from './helpers'

test('self-hosted Inter loads and nothing is requested from Google Fonts', async ({ page }) => {
  const external: string[] = []
  page.on('request', request => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) external.push(request.url())
  })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  for (const weight of [400, 500, 600, 700, 800]) expect(await page.evaluate(w => document.fonts.check(`${w} 1em Inter`), weight)).toBe(true)
  expect(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Inter')
  expect(await page.locator('h1').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Inter')
  expect(external).toEqual([])
})

test('design tokens: canvas, ink, white cards and the 1184px container', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const t = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement)
    const token = (n: string) => root.getPropertyValue(n).trim().toUpperCase()
    return {
      canvas: token('--canvas'), surface: token('--surface'), alt: token('--surface-alt'), ink: token('--ink'), soft: token('--ink-soft'),
      accent: token('--accent'), deep: token('--accent-deep'), line: token('--line'),
      bodyBg: getComputedStyle(document.body).backgroundColor, bodyColor: getComputedStyle(document.body).color,
      card: getComputedStyle(document.querySelector('#services article')!).backgroundColor,
      container: document.querySelector('#top .container')!.getBoundingClientRect().width,
    }
  })
  expect(t).toMatchObject({
    canvas: '#F7F7F4', alt: '#EBF1F5', ink: '#10263B', soft: '#506273', accent: '#1475C7', deep: '#07589B', line: '#D7E0E7',
    bodyBg: 'rgb(247, 247, 244)', bodyColor: 'rgb(16, 38, 59)', card: 'rgb(255, 255, 255)',
  })
  expect(['#FFFFFF', '#FFF']).toContain(t.surface) // the minifier shortens #FFFFFF
  expect(t.container).toBe(1184)
})

test('section rhythm and gutters follow the brief', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  expect(await page.locator('#problems').evaluate(el => getComputedStyle(el).paddingTop)).toBe('112px')
  const gutter = (await page.locator('#problems .container').evaluate(el => parseFloat(getComputedStyle(el).paddingLeft)))
  expect(gutter).toBe(40)
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.locator('#problems').evaluate(el => getComputedStyle(el).paddingTop)).toBe('72px')
  expect(await page.locator('#problems .container').evaluate(el => getComputedStyle(el).paddingLeft)).toBe('20px')
  await page.setViewportSize({ width: 768, height: 1024 })
  expect(await page.locator('#problems .container').evaluate(el => getComputedStyle(el).paddingLeft)).toBe('32px')
})

test('phone body text and the focus ring meet the brief', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  expect(await page.locator('#problems article p').first().evaluate(el => getComputedStyle(el).fontSize)).toBe('16px')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement!); return [cs.outlineWidth, cs.outlineStyle, cs.outlineOffset] })
  expect(ring).toEqual(['3px', 'solid', '3px'])
})

test('no old binder motifs and no trackers on any page', async ({ page }) => {
  for (const path of ROUTES) {
    const requests: string[] = []
    page.on('request', r => requests.push(r.url()))
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('.desk, .sheet, .tabs, .masthead, .colophon, .divider, .clause, .sticky-bar, .sticky-cta, .cover'), path).toHaveCount(0)
    const foreign = requests.filter(u => !u.startsWith('http://127.0.0.1'))
    expect(foreign, path).toEqual([])
    expect(await page.locator('script[src]').evaluateAll(els => els.map(e => e.getAttribute('src')!).filter(s => /^https?:/.test(s))), path).toEqual([])
    page.removeAllListeners('request')
  }
})

test('structured data parses as a ProfessionalService', async ({ page }) => {
  await page.goto('/')
  const data = await page.evaluate(() => JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!))
  expect(data['@context']).toBe('https://schema.org')
  expect(data['@type']).toBe('ProfessionalService')
})
