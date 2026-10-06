import { expect, test } from '@playwright/test'

test('shows the active board mode for buttons, shortcuts and fullscreen', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const indicator = page.locator('.tactics-mode-indicator')
  await expect(indicator).toHaveText('Move players')
  await page.keyboard.press('a')
  await expect(indicator).toHaveText('Draw arrows')
  await page.keyboard.press('Escape')
  await expect(indicator).toHaveText('Move players')
  await page.getByRole('button', { name: 'Draw arrows', exact: true }).click()
  await expect(indicator).toHaveText('Draw arrows')
  await page.keyboard.press('Alt+Enter')
  await expect(indicator).toBeVisible()
  await page.getByRole('button', { name: 'Move players', exact: true }).click()
  await expect(indicator).toHaveText('Move players')
})
