import { test, expect } from '@playwright/test'
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0
    localStorage.setItem('karamel.games.language', 'en')
  })
})
test('discovers Hangman, wins with keyboard, replays and loses', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Play Hangman', exact: true }).click()
  await expect(page).toHaveURL('/hangman?mode=online')
  await page.getByRole('link', { name: 'Play solo', exact: true }).click()
  await expect(page).toHaveURL('/hangman')
  await expect(
    page.getByRole('button', { name: 'C', exact: true }),
  ).toBeVisible()
  await page.keyboard.press('c')
  await page.keyboard.press('a')
  await page.keyboard.press('t')
  await expect(page.getByRole('status')).toContainText('You found it!')
  await expect(
    page.getByRole('button', { name: 'Z', exact: true }),
  ).toBeDisabled()
  await page.getByRole('button', { name: 'New word', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('6 guesses left')
  for (const letter of 'ABCDFG')
    await page.getByRole('button', { name: letter, exact: true }).click()
  await expect(page.getByRole('status')).toContainText('The word was OTTER')
  await page.getByRole('button', { name: 'New word', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('6 guesses left')
})
test('plays Turkish on mobile without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/hangman')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('tr')
  await expect(
    page.getByRole('heading', { name: 'Adam Asmaca', exact: true }),
  ).toBeVisible()
  for (const letter of ['K', 'E', 'D', 'İ'])
    await page.getByRole('button', { name: letter, exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Kelimeyi buldun!')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
  await page.screenshot({ path: 'outputs/hangman-mobile.png', fullPage: true })
})
