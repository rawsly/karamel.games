import { expect, test } from '@playwright/test'

test('horizontal Home is left and Away right with visible sidebar collapse in normal mode', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const normalPitch = (await page.locator('.tactics-pitch').boundingBox())!
  expect(normalPitch.width).toBeGreaterThan(normalPitch.height)
  const normalHome = (await page.locator('[data-slot="home-1"]').boundingBox())!
  expect(normalHome.width).toBeGreaterThanOrEqual(56)
  const normalLabel = (await page
    .locator('[data-slot="home-1"] .tactics-player-name')
    .boundingBox())!
  expect(
    Math.abs(
      normalLabel.x +
        normalLabel.width / 2 -
        normalHome.x -
        normalHome.width / 2,
    ),
  ).toBeLessThan(1)
  const normalAway = (await page.locator('[data-slot="away-1"]').boundingBox())!
  expect(normalHome.x).toBeLessThan(normalPitch.x + normalPitch.width / 2)
  expect(normalAway.x).toBeGreaterThan(normalPitch.x + normalPitch.width / 2)
  await expect(
    page
      .locator('.tactics-controls')
      .getByRole('button', { name: 'Collapse sidebar', exact: true }),
  ).toBeVisible()
  await page
    .locator('.tactics-controls')
    .getByRole('button', { name: 'Collapse sidebar', exact: true })
    .click()
  await expect(page.locator('.tactics-controls')).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'Expand sidebar', exact: true }),
  ).toBeFocused()
  await page.keyboard.press('s')
  const pitch = (await page.locator('.tactics-pitch').boundingBox())!
  const home = (await page.locator('[data-slot="home-1"]').boundingBox())!
  expect(home.width).toBeGreaterThanOrEqual(80)
  const streamingLabel = (await page
    .locator('[data-slot="home-1"] .tactics-player-name')
    .boundingBox())!
  expect(
    Math.abs(
      streamingLabel.x + streamingLabel.width / 2 - home.x - home.width / 2,
    ),
  ).toBeLessThan(1)
  const away = (await page.locator('[data-slot="away-1"]').boundingBox())!
  expect(home.x).toBeLessThan(pitch.x + pitch.width / 2)
  expect(away.x).toBeGreaterThan(pitch.x + pitch.width / 2)
})
