import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const path of ['/privacy/', '/terms/']) {
  test(`${path} loads with a heading and has no accessibility violations`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText('Last updated: October 2026')).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
}

test('the footer links to privacy and terms on every public page', async ({ page }) => {
  for (const path of ['/', '/client-engine/', '/kit/', '/privacy/', '/terms/']) {
    await page.goto(path)
    const footer = page.locator('footer.colophon')
    await expect(footer.getByRole('link', { name: 'Privacy' }), path).toHaveAttribute('href', '/privacy/')
    await expect(footer.getByRole('link', { name: 'Terms' }), path).toHaveAttribute('href', '/terms/')
  }
})
