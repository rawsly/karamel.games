import { expect, test } from '@playwright/test'

test('keeps desktop controls sticky and scrollable with board settings outside the sidebar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const sidebar = page.locator('.tactics-controls')
  await expect(
    page
      .locator('.tactics-rail-pitch')
      .getByRole('button', { name: 'Draw arrows', exact: true }),
  ).toHaveCount(0)
  await expect(
    page
      .locator('.tactics-controls')
      .getByRole('button', { name: 'Draw arrows', exact: true }),
  ).toHaveCount(0)
  const fullscreen = await page
    .locator('.tactics-board-tools .tactics-fullscreen-toggle')
    .boundingBox()
  const settings = await page.locator('.tactics-board-settings').boundingBox()
  expect(fullscreen!.y).toBeCloseTo(settings!.y, 0)
  expect(fullscreen!.height).toBeCloseTo(settings!.height, 0)
  await expect(sidebar).toHaveCSS('position', 'sticky')
  await expect(sidebar).toHaveCSS('overflow-y', 'auto')
  await expect(sidebar.getByRole('checkbox')).toHaveCount(0)
  await page.getByText('Board settings', { exact: true }).click()
  await page.getByRole('checkbox', { name: 'Show player photos' }).uncheck()
  await page.evaluate(() => window.scrollTo(0, 600))
  expect((await sidebar.boundingBox())!.y).toBeCloseTo(20, 0)
  expect(
    await sidebar.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    ),
  ).toBe(true)
  await sidebar.evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  expect(
    await sidebar.evaluate((element) => element.scrollTop),
  ).toBeGreaterThan(0)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(sidebar).toHaveCSS('position', 'static')
})
