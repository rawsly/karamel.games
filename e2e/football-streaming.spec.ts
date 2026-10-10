import { expect, test } from '@playwright/test'

test('S toggles streaming and ignores typing and modified shortcuts', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('textbox', { name: 'Player name' }).fill('s')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--streaming/,
  )
  await page.getByRole('button', { name: 'Streaming', exact: true }).focus()
  await page.keyboard.press('Control+s')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--streaming/,
  )
  await page.keyboard.press('s')
  await expect(page.locator('.tactics-layout')).toHaveClass(
    /tactics-layout--streaming/,
  )
  await page.keyboard.press('s')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--streaming/,
  )
})

test('normal scoreboard supports team popups and styled formation choices', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const scoreboard = page.locator('.tactics-scoreboard')
  await expect(
    scoreboard.getByRole('button', { name: 'Home', exact: true }),
  ).toBeVisible()
  await scoreboard.getByRole('button', { name: 'Home', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(
    scoreboard.getByRole('button', { name: 'Home', exact: true }),
  ).toBeFocused()
  await scoreboard.getByRole('button', { name: /Home formation/ }).click()
  await page.getByRole('menuitemradio', { name: '3-5-2', exact: true }).click()
  await expect(
    page.getByRole('combobox', { name: 'Home formation', exact: true }),
  ).toHaveValue('3-5-2')
  await scoreboard.getByRole('button', { name: 'Away', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
})

test('streaming scoreboard opens team selection and changes formations directly', async ({
  page,
}) => {
  await page.route('**/api/football/teams?*', (route) =>
    route.fulfill({
      json: { teams: [{ id: 645, name: 'Galatasaray', country: 'Turkey' }] },
    }),
  )
  await page.route('**/api/football/squad?*', (route) =>
    route.fulfill({
      json: {
        provider: 'API-Football',
        fetchedAt: '2026-10-10T10:00:00Z',
        cached: false,
        team: { id: 645, name: 'Galatasaray' },
        players: [
          { id: 1, name: 'Captain', number: 1, position: 'Goalkeeper' },
        ],
      },
    }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('button', { name: 'Streaming', exact: true }).click()
  const scoreboard = page.locator('.tactics-scoreboard')
  await scoreboard.getByRole('button', { name: 'Home', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Team search' }).fill('Gala')
  await page.getByRole('button', { name: /Galatasaray.*Turkey/ }).click()
  await expect(scoreboard).toContainText('Galatasaray')
  await expect(
    scoreboard.getByRole('button', { name: 'Home: Galatasaray', exact: true }),
  ).toBeFocused()
  await expect(
    page.getByRole('button', { name: 'Home player 1, Captain', exact: true }),
  ).toBeVisible()
  await scoreboard.getByRole('button', { name: /Home formation/ }).click()
  await page.getByRole('menuitemradio', { name: '3-5-2', exact: true }).click()
  await expect(
    scoreboard.getByRole('button', { name: /Home formation/ }),
  ).toContainText('3-5-2')
  await expect(
    page.getByRole('button', { name: 'Home player 1, Captain', exact: true }),
  ).toBeVisible()
  await scoreboard.getByRole('button', { name: 'Away', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(
    scoreboard.getByRole('button', { name: 'Away', exact: true }),
  ).toBeFocused()
  await scoreboard.getByRole('button', { name: /Away formation/ }).click()
  await page
    .getByRole('menuitemradio', { name: '4-2-3-1', exact: true })
    .click()
  await expect(
    scoreboard.getByRole('button', { name: /Away formation/ }),
  ).toContainText('4-2-3-1')
  await expect(page.locator('.tactics-controls')).toBeHidden()
})

test('streaming fills the screen horizontally and preserves edits and arrows', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('textbox', { name: 'Player name' }).fill('Captain')
  await page.getByRole('button', { name: 'Streaming', exact: true }).click()
  await expect(page.locator('.tactics-layout')).toHaveClass(
    /tactics-layout--streaming/,
  )
  await expect(page.locator('.tactics-controls')).toBeHidden()
  expect(
    (await page
      .getByRole('button', { name: 'Exit streaming', exact: true })
      .boundingBox())!.height,
  ).toBe(52)
  const pitch = page.locator('.tactics-pitch')
  const bounds = (await pitch.boundingBox())!
  expect(bounds.width).toBeGreaterThan(bounds.height)
  const player = page.getByRole('button', {
    name: 'Home player 1, Captain',
    exact: true,
  })
  const before = (await player.boundingBox())!
  expect(before.width).toBe(80)
  await expect(
    page.getByRole('button', { name: 'Exit streaming', exact: true }),
  ).toHaveCSS('background-color', 'rgb(45, 27, 41)')
  await player.focus()
  await page.keyboard.press('ArrowRight')
  expect((await player.boundingBox())!.x).toBeGreaterThan(before.x)
  await page.keyboard.press('a')
  await page.mouse.move(
    bounds.x + bounds.width * 0.4,
    bounds.y + bounds.height * 0.4,
  )
  await page.mouse.down()
  await page.mouse.move(
    bounds.x + bounds.width * 0.6,
    bounds.y + bounds.height * 0.6,
  )
  await page.mouse.up()
  await expect(page.locator('.tactics-arrow-line')).toHaveCount(1)
  await page
    .getByRole('button', { name: 'Switch to player mode', exact: true })
    .click()
  await expect(page.locator('.tactics-arrow-handle')).toHaveCount(0)
  await page.getByRole('button', { name: 'Clear arrows', exact: true }).click()
  await expect(page.locator('.tactics-arrow-line')).toHaveCount(0)
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-line')).toHaveCount(1)
  await page.keyboard.press('c')
  await expect(page.locator('.tactics-arrow-line')).toHaveCount(0)
  await page.keyboard.press('Control+z')
  await expect(page.locator('.tactics-arrow-line')).toHaveCSS(
    'stroke-width',
    '0.45px',
  )
  await expect(page.locator('.tactics-arrowhead')).toHaveAttribute(
    'transform',
    /scale\(0\.65\)/,
  )
  await page.screenshot({ path: 'outputs/football-streaming-desktop.png' })
  await page
    .getByRole('button', { name: 'Exit streaming', exact: true })
    .click()
  await expect(page.getByRole('textbox', { name: 'Player name' })).toHaveValue(
    'Captain',
  )
  await expect(page.locator('.tactics-arrow-line')).toHaveCount(1)
})

test('streaming supports a small viewport and Escape with denied fullscreen', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () =>
      Promise.reject(new Error('Denied'))
  })
  await page.setViewportSize({ width: 740, height: 390 })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('tr')
  await page.getByRole('button', { name: 'Yayın modu', exact: true }).click()
  const pitch = (await page.locator('.tactics-pitch').boundingBox())!
  expect(pitch.width).toBeGreaterThan(pitch.height)
  expect(pitch.x).toBeGreaterThanOrEqual(0)
  expect(pitch.y + pitch.height).toBeLessThanOrEqual(390)
  await expect(
    page.getByRole('button', { name: 'Yayından çık', exact: true }),
  ).toBeVisible()
  expect(
    (await page
      .getByRole('button', { name: 'Yayından çık', exact: true })
      .boundingBox())!.height,
  ).toBe(52)
  await page.screenshot({ path: 'outputs/football-streaming-mobile.png' })
  await page.setViewportSize({ width: 390, height: 740 })
  for (const control of await page
    .locator('.tactics-scoreboard')
    .locator('.tactics-scoreboard-formation')
    .all()) {
    const box = (await control.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(390)
  }
  await page.screenshot({ path: 'outputs/football-streaming-portrait.png' })
  await page.keyboard.press('Escape')
  await expect(page.locator('.tactics-layout')).not.toHaveClass(
    /tactics-layout--streaming/,
  )
})

test('streaming uses a styled keyboard picker and clickable mode actions without sidebar toggle', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page.getByRole('button', { name: 'Streaming', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Show sidebar', exact: true }),
  ).toHaveCount(0)
  const trigger = page.getByRole('button', { name: /Home formation/ })
  await trigger.click()
  await expect(
    page.getByRole('menuitemradio', { name: '4-3-3', exact: true }),
  ).toBeFocused()
  await page.screenshot({ path: 'outputs/football-formation-menu.png' })
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(trigger).toContainText('4-4-2')
  await expect(trigger).toBeFocused()
  await trigger.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(page.locator('.tactics-layout')).toHaveClass(
    /tactics-layout--streaming/,
  )
  await trigger.click()
  await page.locator('.tactics-layout').click({ position: { x: 5, y: 200 } })
  await expect(page.getByRole('menu')).toHaveCount(0)
  await trigger.click()
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await expect(trigger).toContainText('5-4-1')
  await trigger.click()
  const selected = page.getByRole('menuitemradio', {
    name: '5-4-1',
    exact: true,
  })
  await expect(selected).toBeFocused()
  const selectedBounds = (await selected.boundingBox())!
  const menuBounds = (await page.getByRole('menu').boundingBox())!
  expect(selectedBounds.y + selectedBounds.height).toBeLessThanOrEqual(
    menuBounds.y + menuBounds.height,
  )
  await page.keyboard.press('Escape')
  await page
    .getByRole('button', { name: 'Switch to arrow mode', exact: true })
    .click()
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'data-mode',
    'draw',
  )
  await page
    .getByRole('button', { name: 'Switch to player mode', exact: true })
    .click()
  await expect(page.locator('.tactics-mode-indicator')).toHaveAttribute(
    'data-mode',
    'move',
  )
})
