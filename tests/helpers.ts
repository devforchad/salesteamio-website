import type { Page } from '@playwright/test'

export const ROUTES = ['/', '/client-engine/', '/client-engine/thanks/', '/kit/', '/privacy/', '/terms/', '/pvbmodernwellness/']
export const VIEWPORTS = [
  { width: 360, height: 780 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
]
export const HOME_ANCHORS = ['top', 'problems', 'services', 'work', 'method', 'about', 'contact']

// Everything that sticks out past the viewport, ignoring zero-size and
// visually hidden helpers (the honeypot, .sr text).
export function findOverflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    const out: string[] = []
    for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
      const r = el.getBoundingClientRect()
      if (r.width <= 1 || r.height <= 1) continue
      if (el.closest('.form-honeypot, .sr, [hidden]')) continue
      if (r.right > vw + 1 || r.left < -1) out.push(`${el.tagName.toLowerCase()}.${el.className} ${Math.round(r.left)}..${Math.round(r.right)}`)
    }
    return { doc: document.documentElement.scrollWidth - window.innerWidth, out: out.slice(0, 8) }
  })
}

// Listens for console errors and uncaught exceptions on a page.
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`) })
  return errors
}
