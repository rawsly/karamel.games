import { expect, test } from '@playwright/test'

test('centers the shortcut beside the mode button on desktop and mobile', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const button = await page.locator('.tactics-mode-indicator').boundingBox()
    const shortcut = await page.locator('.tactics-mode-shortcut').boundingBox()
    expect(button).not.toBeNull()
    expect(shortcut).not.toBeNull()
    expect(
      Math.abs(
        button!.y + button!.height / 2 - shortcut!.y - shortcut!.height / 2,
      ),
    ).toBeLessThan(1)
    expect(shortcut!.x).toBeGreaterThan(button!.x + button!.width)
  }
})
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
