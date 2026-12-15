import { expect, test, type Page } from '@playwright/test'
import { findOverflow, HOME_ANCHORS, ROUTES, trackErrors, VIEWPORTS } from './helpers'

// Geometry runs once, in the desktop project, because it sets its own viewports.
test.beforeEach(({}, testInfo) => { test.skip(testInfo.project.name !== 'desktop', 'sets its own viewports') })

const ready = (page: Page) => page.evaluate(() => document.fonts.ready)

for (const path of ROUTES) {
  for (const viewport of VIEWPORTS.slice(0, 2)) {
    test(`${path} at ${viewport.width}px: no overflow, no console errors, legible controls`, async ({ page }) => {
      const errors = trackErrors(page)
      await page.setViewportSize(viewport)
      await page.goto(path)
      await ready(page)
      const { doc, out } = await findOverflow(page)
      expect(doc, `document overflows: ${out.join(' | ')}`).toBeLessThanOrEqual(0)
      expect(out, 'elements past the screen edge').toEqual([])

      const small = await page.evaluate(() => {
        const bad: string[] = []
        for (const el of document.querySelectorAll<HTMLElement>('input:not([type=hidden]):not([type=checkbox]), select, textarea')) {
          if (el.closest('.form-honeypot')) continue
          if (parseFloat(getComputedStyle(el).fontSize) < 16) bad.push(`${el.tagName} ${el.getAttribute('name')}`)
        }
        for (const el of document.querySelectorAll<HTMLElement>('main p, main li, main td, main dd')) {
          // the 12px uppercase labels (eyebrows, tags) are specified by the brief
          if (getComputedStyle(el).textTransform === 'uppercase') continue
          if (el.getBoundingClientRect().width && parseFloat(getComputedStyle(el).fontSize) < 14) bad.push(`text ${el.textContent!.slice(0, 30)}`)
        }
        return bad
      })
      expect(small).toEqual([])

      const tiny = await page.evaluate(() => {
        const bad: string[] = []
        const inline = (el: Element) => {
          const p = el.closest('p, li, dd, td, summary, label')
          return !!p && !!p.textContent && p.textContent.trim().length > (el.textContent ?? '').trim().length + 2
        }
        for (const el of document.querySelectorAll<HTMLElement>('a[href], button, select, input:not([type=hidden]), summary')) {
          if (el.closest('.form-honeypot, [hidden]') || el.getAttribute('aria-hidden') === 'true' || el.tabIndex < 0) continue
          const r = el.getBoundingClientRect()
          if (!r.width || !r.height) continue
          if (el.matches('a') && inline(el)) continue
          if (el.matches('input[type=checkbox]')) continue
          if (r.width < 43.5 || r.height < 43.5) bad.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`)
        }
        return bad
      })
      expect(tiny, 'targets under 44x44').toEqual([])
      expect(errors).toEqual([])
    })
  }
  for (const viewport of VIEWPORTS.slice(2)) {
    test(`${path} at ${viewport.width}px: no overflow`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto(path)
      await ready(page)
      const { doc, out } = await findOverflow(page)
      expect(doc, out.join(' | ')).toBeLessThanOrEqual(0)
      expect(out).toEqual([])
    })
  }
}

test('no page hides overflow on html or body, and nothing scrolls vertically inside the page', async ({ page }) => {
  for (const path of ROUTES) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(path)
    const found = await page.evaluate(() => {
      const bad: string[] = []
      for (const el of [document.documentElement, document.body]) {
        if (getComputedStyle(el).overflowX === 'hidden' || getComputedStyle(el).overflowX === 'clip') bad.push(`${el.tagName} overflow-x`)
        if (getComputedStyle(el).overflowY === 'hidden') bad.push(`${el.tagName} overflow-y hidden while menu closed`)
      }
      for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
        const oy = getComputedStyle(el).overflowY
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1 && el.getBoundingClientRect().height > 0) bad.push(`${el.className} nested scroll`)
      }
      return bad
    })
    expect(found, path).toEqual([])
  }
})

test('sticky header is 76px on desktop and 64px on phone, with one h1 per page', async ({ page }) => {
  for (const path of ROUTES) {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(path)
    const header = page.locator('header.site-header')
    expect((await header.boundingBox())!.height, path).toBe(76)
    await page.mouse.wheel(0, 700)
    await page.waitForTimeout(150)
    expect((await header.boundingBox())!.y, `${path} sticky`).toBe(0)
    await expect(page.locator('h1'), path).toHaveCount(1)
    await page.setViewportSize({ width: 390, height: 844 })
    await expect.poll(async () => (await header.boundingBox())!.height, path).toBe(64)
  }
})

for (const viewport of [{ width: 390, height: 844, top: 80, header: 64 }, { width: 1280, height: 800, top: 92, header: 76 }]) {
  test(`home anchors clear the sticky header at ${viewport.width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')
    for (const id of HOME_ANCHORS) {
      expect(await page.locator(`#${id}`).evaluate(el => parseFloat(getComputedStyle(el).scrollMarginTop)), id).toBe(viewport.top)
      await page.goto(`/#${id}`)
      await page.evaluate(() => document.fonts.ready)
      await expect.poll(() => page.evaluate(i => {
        const el = document.getElementById(i)!
        const head = el.querySelector('h1, h2')!
        return { top: el.getBoundingClientRect().top, head: head.getBoundingClientRect().top }
      }, id), id).toMatchObject({ top: expect.any(Number) })
      const { top, head } = await page.evaluate(i => {
        const el = document.getElementById(i)!
        return { top: el.getBoundingClientRect().top, head: el.querySelector('h1, h2')!.getBoundingClientRect().top }
      }, id)
      if (id !== 'top') expect(top, `${id} section top`).toBeGreaterThanOrEqual(viewport.header - 1)
      expect(head, `${id} heading`).toBeGreaterThanOrEqual(viewport.header)
    }
    await context.close()
  })
}

test('mobile menu: opens, traps focus, locks body, scrolls inside and dismisses three ways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const button = page.getByRole('button', { name: 'Open menu' })
  const box = (await button.boundingBox())!
  expect(box.width).toBeGreaterThanOrEqual(44)
  expect(box.height).toBeGreaterThanOrEqual(44)
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#site-menu')).toBeHidden()

  await button.click()
  const menu = page.locator('#site-menu')
  await expect(menu).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
  for (const name of ['Services', 'Work', 'How it works', 'About', 'Client Engine', 'Creator Funnel Kit']) {
    await expect(menu.getByRole('link', { name, exact: true })).toBeVisible()
  }
  await expect(menu.getByRole('link', { name: 'Tell Chad what’s breaking' })).toHaveAttribute('href', '#contact')
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('#site-menu')), `tab ${i}`).toBe(true)
  }
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Shift+Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('#site-menu')), `shift-tab ${i}`).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')

  await button.click()
  await page.getByRole('button', { name: 'Close menu' }).click()
  await expect(menu).toBeHidden()

  await button.click()
  await menu.getByRole('link', { name: 'Services', exact: true }).click()
  await expect(menu).toBeHidden()
  await expect(page.locator('#services')).toBeInViewport()
  // page scrolls again after the drawer closes
  const y = await page.evaluate(() => { window.scrollTo(0, 0); window.scrollBy(0, 300); return window.scrollY })
  expect(y).toBeGreaterThan(0)
})

test('mobile menu: backdrop tap dismisses, and a short screen scrolls inside the menu', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.locator('#site-menu')).toBeVisible()
  await page.mouse.click(20, 500)
  await expect(page.locator('#site-menu')).toBeHidden()

  await page.setViewportSize({ width: 390, height: 360 })
  await page.getByRole('button', { name: 'Open menu' }).click()
  const panel = page.locator('#site-menu .menu-panel')
  const scrolls = await panel.evaluate(el => { el.scrollTop = 9999; return { max: el.scrollHeight - el.clientHeight, top: el.scrollTop } })
  expect(scrolls.max).toBeGreaterThan(0)
  expect(scrolls.top).toBeGreaterThan(0)
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeVisible()
})

test('widening the window closes the menu and releases the body lock', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(page.locator('#site-menu')).toBeHidden()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
})

test('desktop nav shows the four section links, the contact button and the secondary routes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const nav = page.locator('header.site-header nav[aria-label="Primary"]')
  for (const [name, href] of [['Services', '#services'], ['Work', '#work'], ['How it works', '#method'], ['About', '#about']]) {
    await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
  }
  await expect(page.locator('header.site-header').getByRole('link', { name: 'Tell Chad what’s breaking' })).toHaveAttribute('href', '#contact')
  await expect(page.locator('header.site-header').getByRole('link', { name: 'Client Engine' })).toHaveAttribute('href', '/client-engine/')
  await expect(page.locator('header.site-header').getByRole('link', { name: 'Kit', exact: true })).toHaveAttribute('href', '/kit/')
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()
})

test('other pages point the shared nav home and mark the current page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  for (const [path, current] of [['/client-engine/', 'Client Engine'], ['/kit/', 'Kit'], ['/privacy/', null], ['/work/', null]] as const) {
    await page.goto(path)
    const header = page.locator('header.site-header')
    await expect(header.getByRole('link', { name: 'Services', exact: true }), path).toHaveAttribute('href', '/#services')
    await expect(header.getByRole('link', { name: 'How it works', exact: true }), path).toHaveAttribute('href', '/#method')
    await expect(header.getByRole('link', { name: 'Tell Chad what’s breaking' }), path).toHaveAttribute('href', '/#contact')
    if (current) await expect(header.getByRole('link', { name: current, exact: true })).toHaveAttribute('aria-current', 'page')
    else await expect(header.locator('[aria-current="page"]')).toHaveCount(0)
  }
  await page.goto('/client-engine/thanks/')
  await expect(page.locator('header.site-header').getByRole('link', { name: /Back to home/ })).toHaveAttribute('href', '/')
})

test('reduced motion turns off animation, transitions and smooth scrolling', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  await page.goto('/')
  const motion = await page.evaluate(() => {
    const bad: string[] = []
    if (getComputedStyle(document.documentElement).scrollBehavior !== 'auto') bad.push('scroll-behavior')
    for (const el of document.querySelectorAll<HTMLElement>('a, button, article, li, div')) {
      const cs = getComputedStyle(el)
      const t = parseFloat(cs.transitionDuration.split(',')[0])
      const a = cs.animationName !== 'none' && parseFloat(cs.animationDuration) > 0.001
      if (t > 0.001 || a) bad.push(`${el.tagName}.${el.className}`)
    }
    return bad
  })
  expect(motion).toEqual([])
  await context.close()
})

test('hero heading never leaves a lone word on its last line or breaks inside a word', async ({ page }) => {
  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport)
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const result = await page.evaluate(() => {
      const h1 = document.querySelector('h1')!
      const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT)
      const lines = new Map<number, number>()
      let broken = 0
      for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
        for (const m of n.data.matchAll(/\S+/g)) {
          const r = document.createRange()
          r.setStart(n, m.index!); r.setEnd(n, m.index! + m[0].length)
          const rects = r.getClientRects()
          if (rects.length > 1) broken++
          const y = Math.round(rects[0].top)
          lines.set(y, (lines.get(y) ?? 0) + 1)
        }
      }
      const counts = [...lines.entries()].sort((a, b) => a[0] - b[0]).map(e => e[1])
      return { counts, broken, wide: h1.scrollWidth > h1.clientWidth }
    })
    expect(result.broken, `mid-word break at ${viewport.width}`).toBe(0)
    expect(result.wide).toBe(false)
    if (result.counts.length > 1) expect(result.counts[result.counts.length - 1], `orphan at ${viewport.width}: ${result.counts}`).toBeGreaterThan(1)
  }
})

for (const path of ['/', '/client-engine/', '/kit/']) {
  for (const viewport of VIEWPORTS.slice(0, 3)) {
    test(`${path} at ${viewport.width}px: honeypot input computes to 16px`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto(path)
      const honeypot = page.locator('input[name=website]')
      await expect(honeypot).toHaveCount(1)
      const size = await honeypot.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
      expect(size).toBeGreaterThanOrEqual(16)
    })
  }
}
