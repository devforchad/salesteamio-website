import { expect, test } from '@playwright/test'
import { parseBookingUrl } from '../src/booking'

test('only a valid https URL enables booking', () => {
  expect(parseBookingUrl('https://cal.example.com/chad')).toBe('https://cal.example.com/chad')
  expect(parseBookingUrl('  https://cal.example.com/chad?x=1  ')).toBe('https://cal.example.com/chad?x=1')
  for (const bad of [undefined, '', '   ', 'http://cal.example.com/chad', 'javascript:alert(1)', 'mailto:chad@salesteamio.com', '//cal.example.com', 'cal.example.com', 'https://', 'https://user:pw@cal.example.com/']) {
    expect(parseBookingUrl(bad), String(bad)).toBeNull()
  }
})

test('by default no booking promise or link is shown anywhere', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/book a call/i)).toHaveCount(0)
  await expect(page.locator('#top a.btn')).toHaveCount(1) // only the contact CTA
  await expect(page.locator('#top').getByRole('link', { name: 'Tell Chad what’s breaking' })).toHaveAttribute('href', '#contact')
  await expect(page.locator('#contact').getByRole('link', { name: /Book a call/ })).toHaveCount(0)
})
