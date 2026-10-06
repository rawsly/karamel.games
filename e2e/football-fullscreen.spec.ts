/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test('Alt+Enter shows the workspace fullscreen and preserves edits after exit', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('textbox', { name: 'Player name' }).fill('Captain')
  await page.getByRole('button', { name: 'Fullscreen', exact: true }).focus()
  await page.keyboard.press('Alt+Enter')
  await expect(
    page.getByRole('button', { name: 'Exit fullscreen', exact: true }),
  ).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() =>
        document.fullscreenElement?.classList.contains('tactics-layout'),
      ),
    )
    .toBe(true)
  await expect(
    page.locator('.tactics-layout--fullscreen .tactics-board'),
  ).toBeVisible()
  await expect(
    page.locator('.tactics-layout--fullscreen .tactics-controls'),
  ).toBeVisible()
  expect(
    await page.evaluate(() =>
      document.fullscreenElement?.querySelector('.tactics-intro'),
    ),
  ).toBeNull()
  await page.keyboard.press('Alt+Enter')
  await expect(
    page.getByRole('button', { name: 'Fullscreen', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Player name' })).toHaveValue(
    'Captain',
  )
  await page.getByRole('button', { name: 'Fullscreen', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Fullscreen', exact: true }),
  ).toBeVisible()
})

test('uses a viewport fallback when fullscreen is denied', async ({ page }) => {
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () =>
      Promise.reject(new Error('Denied'))
  })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('button', { name: 'Fullscreen', exact: true }).click()
  await expect(page.locator('.tactics-layout')).toHaveClass(
    /tactics-layout--fullscreen/,
  )
  expect(await page.evaluate(() => document.fullscreenElement)).toBeNull()
  await page.keyboard.press('Escape')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--fullscreen/,
  )
})
