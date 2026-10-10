import { expect, test } from '@playwright/test'

test('shows the active board mode for buttons, shortcuts and fullscreen', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const indicator = page.locator('.tactics-mode-indicator')
  await expect(indicator).toHaveText('Switch to arrow mode')
  await page.keyboard.press('a')
  await expect(indicator).toHaveText('Switch to player mode')
  await page.keyboard.press('Escape')
  await expect(indicator).toHaveText('Switch to arrow mode')
  await page.locator('.tactics-mode-indicator').click()
  await expect(indicator).toHaveText('Switch to player mode')
  await page.keyboard.press('s')
  await expect(indicator).toBeVisible()
  await page.locator('.tactics-mode-indicator').click()
  await expect(indicator).toHaveText('Switch to arrow mode')
})
