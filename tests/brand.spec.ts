import { expect, test } from '@playwright/test'
import { readFileSync, statSync } from 'node:fs'
import { ROUTES } from './helpers'

const pub = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url))
const png = (p: string) => { const b = pub(p); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), sig: b.subarray(1, 4).toString() } }

test('icon files exist at the right sizes', () => {
  expect(png('favicon-16.png')).toEqual({ w: 16, h: 16, sig: 'PNG' })
  expect(png('favicon-32.png')).toEqual({ w: 32, h: 32, sig: 'PNG' })
  expect(png('favicon-48.png')).toEqual({ w: 48, h: 48, sig: 'PNG' })
  expect(png('favicon-96.png')).toEqual({ w: 96, h: 96, sig: 'PNG' })
  expect(png('favicon-192.png')).toEqual({ w: 192, h: 192, sig: 'PNG' })
  expect(png('apple-touch-icon.png')).toEqual({ w: 180, h: 180, sig: 'PNG' })
  const svg = pub('favicon.svg').toString()
  expect(svg).toContain('<svg')
  expect(svg).toContain('#35adf2') // the blue nodes keep their brand colour
  expect(svg).not.toMatch(/<text/) // mark only, not the wordmark
})

test('favicon.ico is a 16/32/48 multi-image icon', () => {
  const ico = pub('favicon.ico')
  expect([...ico.subarray(0, 4)]).toEqual([0, 0, 1, 0])
  expect(ico.readUInt16LE(4)).toBe(3)
  expect([0, 1, 2].map(i => ico[6 + 16 * i])).toEqual([16, 32, 48])
})

test('the apple touch icon is solid navy with an inset mark', async ({ page }) => {
  await page.goto('/apple-touch-icon.png')
  const px = await page.evaluate(async () => {
    const img = document.querySelector('img')!
    await img.decode()
    const c = document.createElement('canvas'); c.width = c.height = 180
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0)
    const at = (x: number, y: number) => [...g.getImageData(x, y, 1, 1).data]
    return { corner: at(1, 1), edge: at(90, 3), centre: at(90, 90) }
  })
  expect(px.corner).toEqual([16, 38, 59, 255])
  expect(px.edge).toEqual([16, 38, 59, 255])
  expect(px.centre[3]).toBe(255)
})

test('the social card is a 1200x630 JPEG', () => {
  const b = pub('assets/social-card.jpg')
  expect([b[0], b[1]]).toEqual([0xff, 0xd8])
  let i = 2
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue }
    const marker = b[i + 1]
    if (marker >= 0xc0 && marker <= 0xc3) { expect({ h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }).toEqual({ h: 630, w: 1200 }); return }
    i += 2 + b.readUInt16BE(i + 2)
  }
  throw new Error('no JPEG frame header')
})

test('old icons are gone from the repo', () => {
  for (const old of ['assets/favicon-32.png', 'assets/apple-touch-icon.png']) expect(() => statSync(new URL(`../public/${old}`, import.meta.url))).toThrow()
})

for (const path of ROUTES) {
  test(`${path} head: root-path icons, social meta and theme colour`, async ({ page }) => {
    await page.goto(path)
    const hrefOf = (sel: string) => page.locator(`head ${sel}`).getAttribute('href')
    expect(await hrefOf('link[rel="icon"][type="image/svg+xml"]')).toBe('/favicon.svg')
    expect(await hrefOf('link[rel="icon"][sizes="32x32"]')).toBe('/favicon-32.png')
    expect(await hrefOf('link[rel="icon"][sizes="16x16"]')).toBe('/favicon-16.png')
    expect(await hrefOf('link[rel="icon"][sizes="48x48"]')).toBe('/favicon-48.png')
    expect(await hrefOf('link[rel="icon"][sizes="96x96"]')).toBe('/favicon-96.png')
    expect(await hrefOf('link[rel="icon"][sizes="192x192"]')).toBe('/favicon-192.png')
    expect(await hrefOf('link[rel="apple-touch-icon"]')).toBe('/apple-touch-icon.png')
    const meta = (sel: string) => page.locator(`head meta[${sel}]`).getAttribute('content')
    expect(await meta('property="og:image"')).toBe('https://salesteamio.com/assets/social-card.jpg')
    expect(await meta('property="og:image:width"')).toBe('1200')
    expect(await meta('property="og:image:height"')).toBe('630')
    expect(await meta('property="og:image:alt"')).toMatch(/Sales Team IO/)
    expect(await meta('name="twitter:card"')).toBe('summary_large_image')
    expect(await meta('name="twitter:image"')).toBe('https://salesteamio.com/assets/social-card.jpg')
    expect(await meta('name="twitter:image:alt"')).toMatch(/Sales Team IO/)
    expect(await meta('name="theme-color"')).toBe('#F7F7F4')
    for (const href of ['/favicon.svg', '/favicon.ico', '/favicon-16.png', '/favicon-32.png', '/favicon-48.png', '/favicon-96.png', '/favicon-192.png', '/apple-touch-icon.png', '/assets/social-card.jpg']) {
      expect((await page.request.get(href)).status(), href).toBe(200)
    }
  })
}

test('sitemap lists exactly the five public routes', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).toEqual([
    'https://salesteamio.com/', 'https://salesteamio.com/client-engine/', 'https://salesteamio.com/kit/',
    'https://salesteamio.com/privacy/', 'https://salesteamio.com/terms/',
  ])
})
