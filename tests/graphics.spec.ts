import { expect, test } from '@playwright/test'

test('hero handoff diagram is a labelled illustration with one active node and connectors', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const diagram = page.locator('.handoff')
  await expect(diagram.locator('li')).toHaveCount(5)
  await expect(diagram.locator('li[aria-current="step"], li.is-active')).toHaveCount(1)
  const box = (await diagram.boundingBox())!
  const text = (await page.locator('#top h1').boundingBox())!
  expect(box.x).toBeGreaterThan(text.x + text.width - 40) // diagram sits in the right-hand column
  expect(box.height).toBeGreaterThan(300)
  const minHeight = await page.locator('#top').evaluate(el => el.getBoundingClientRect().height)
  expect(minHeight).toBeGreaterThanOrEqual(620)
  expect(minHeight).toBeLessThan(1000) // never a forced full-screen hero
})

test('on a phone the text and action come before the diagram', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const cta = (await page.locator('#top').getByRole('link', { name: 'Tell Chad what’s breaking' }).boundingBox())!
  const diagram = (await page.locator('.handoff').boundingBox())!
  expect(cta.y).toBeLessThan(diagram.y)
  expect(cta.y + cta.height).toBeLessThan(844) // the action is on the first screen
})
