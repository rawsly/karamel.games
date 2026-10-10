import { expect, test } from '@playwright/test'

test('normal sidebar collapses and restores edits and preference after streaming', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('textbox', { name: 'Player name' }).fill('Captain')
  await page
    .getByRole('button', { name: 'Collapse sidebar', exact: true })
    .click()
  await expect(page.locator('.tactics-controls')).toBeHidden()
  const expand = page.getByRole('button', {
    name: 'Expand sidebar',
    exact: true,
  })
  await expect(expand).toHaveAttribute('aria-expanded', 'false')
  await expand.click()
  await expect(page.getByRole('textbox', { name: 'Player name' })).toHaveValue(
    'Captain',
  )
  await page
    .getByRole('button', { name: 'Collapse sidebar', exact: true })
    .click()
  await page.getByRole('button', { name: 'Streaming', exact: true }).click()
  await expect(page.getByRole('button', { name: /sidebar/ })).toHaveCount(0)
  await page
    .getByRole('button', { name: 'Exit streaming', exact: true })
    .click()
  await expect(expand).toBeVisible()
  await expect(page.locator('.tactics-controls')).toBeHidden()
})
