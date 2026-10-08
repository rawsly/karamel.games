import { expect, test } from '@playwright/test'

test('mobile filters have space below refresh', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/pati-picasso')
  const refresh = await page
    .getByRole('button', { name: 'Refresh studios', exact: true })
    .boundingBox()
  const filters = await page.locator('.pp-public-filters').boundingBox()
  expect(filters!.y - (refresh!.y + refresh!.height)).toBeGreaterThanOrEqual(16)
})

test('mobile guessers see the canvas and docked guessing corner together', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 },
  })
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const host = await context.newPage()
  const guest = await context.newPage()
  try {
    await host.goto('/pati-picasso')
    await host.getByLabel('Your cat name').fill('Artist')
    await host
      .getByRole('button', { name: 'Next: word language', exact: true })
      .click()
    await host
      .getByRole('button', { name: 'Next: word theme', exact: true })
      .click()
    await host
      .getByRole('button', { name: 'Create a lobby', exact: true })
      .click()
    await expect(host.getByLabel('Invite link')).toBeVisible()
    const settings = host.getByRole('region', { name: 'Studio settings' })
    await expect(settings.locator('details')).not.toHaveAttribute('open')
    await settings.locator('summary').focus()
    await host.keyboard.press('Enter')
    await expect(settings.locator('dl')).toBeVisible()
    await settings.locator('summary').click()
    await guest.goto(await host.getByLabel('Invite link').inputValue())
    await guest.getByLabel('Your cat name').fill('Guesser')
    await guest.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await host.getByRole('button', { name: 'Start game', exact: true }).click()
    await host
      .getByRole('group', { name: 'Choose your word', exact: true })
      .getByRole('button')
      .first()
      .click()
    await expect(guest.getByLabel('Your guess')).toBeEnabled()
    await guest
      .locator('.pp-desk')
      .evaluate((node) => node.scrollIntoView({ block: 'start' }))
    await expect(guest.getByTestId('drawing-word')).toBeInViewport()
    const board = await guest.getByLabel('Drawing board').boundingBox()
    const chat = await guest.locator('.pp-chat').boundingBox()
    expect(board!.y).toBeGreaterThanOrEqual(0)
    expect(board!.y + board!.height).toBeLessThanOrEqual(chat!.y)
    expect(chat!.y + chat!.height).toBeLessThanOrEqual(667)
    await expect(guest.getByLabel('Your guess')).toBeInViewport()
    await expect(guest.locator('.pp-tools')).not.toBeVisible()
    await expect(host.locator('.pp-tools')).toBeVisible()
    await guest.screenshot({ path: testInfo.outputPath('mobile-guessing.png') })
    await guest.getByLabel('Your guess').fill('a mobile guess')
    await guest.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect(host.getByRole('log')).toContainText('a mobile guess')
    await guest.setViewportSize({ width: 320, height: 568 })
    await guest
      .locator('.pp-desk')
      .evaluate((node) => node.scrollIntoView({ block: 'start' }))
    await expect(guest.getByTestId('drawing-word')).toBeInViewport()
    const narrowBoard = await guest.getByLabel('Drawing board').boundingBox()
    const narrowChat = await guest.locator('.pp-chat').boundingBox()
    expect(narrowBoard!.y + narrowBoard!.height).toBeLessThanOrEqual(
      narrowChat!.y,
    )
    expect(
      await guest.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320)
    await guest.setViewportSize({ width: 1280, height: 800 })
    await expect(guest.locator('.pp-tools')).toBeVisible()
    expect(
      await guest
        .locator('.pp-chat')
        .evaluate((node) => getComputedStyle(node).position),
    ).not.toBe('fixed')
  } finally {
    await context.close()
  }
})
