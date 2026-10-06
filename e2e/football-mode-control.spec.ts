import { expect, test } from '@playwright/test'
test('toggles from the mode button and shows its shortcut without sidebar actions', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const control = page.locator('button.tactics-mode-indicator')
  await expect(control).toHaveAttribute('aria-keyshortcuts', 'A')
  await expect(page.locator('.tactics-mode-shortcut')).toHaveText('A')
  await expect(
    page.locator('.tactics-controls .tactics-arrow-actions'),
  ).toHaveCount(0)
  await control.click()
  await expect(control).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('a')
  await expect(control).toHaveAttribute('aria-pressed', 'false')
})
