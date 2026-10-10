/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

test('opens from home, moves both teams and preserves names through formation changes', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('combobox').selectOption('en')
  await page.getByRole('link', { name: 'Open football tactics board' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Football tactics' }),
  ).toBeVisible()
  await expect(page.locator('.tactics-player')).toHaveCount(22)
  const home = page.locator('.tactics-player--home').nth(1)
  await home.focus()
  await page.keyboard.press('Shift+ArrowRight')
  await expect(home).toHaveAttribute('style', /top: 73%/)
  await page.getByRole('textbox', { name: 'Player name' }).fill('My defender')
  await page
    .getByRole('combobox', { name: 'Home formation' })
    .selectOption('3-5-2')
  await expect(page.getByRole('textbox', { name: 'Player name' })).toHaveValue(
    'My defender',
  )
  await expect(home).toHaveAttribute('style', /left: 25%/)
  const away = page.getByRole('button', { name: 'Away player 2', exact: true })
  await away.scrollIntoViewIfNeeded()
  const box = (await away.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    box.x + box.width / 2 + 70,
    box.y + box.height / 2 + 50,
    { steps: 8 },
  )
  await page.mouse.up()
  await expect(
    page.getByRole('heading', { name: 'Away player 2', exact: true }),
  ).toBeVisible()
  await expect(away).not.toHaveAttribute('style', /left: 20%/)
  await page.getByRole('button', { name: 'Reset positions' }).click()
  await expect(away).toHaveAttribute('style', /left: 20%/)
  await page.getByText('Board settings', { exact: true }).click()
  await page.getByRole('checkbox', { name: 'Show opposition' }).uncheck()
  await expect(page.locator('.tactics-player')).toHaveCount(11)
  await page.getByRole('checkbox', { name: 'Show opposition' }).check()
  await page.screenshot({
    path: 'test-results/football-tactics-desktop.png',
    fullPage: true,
  })
  await page.getByRole('combobox', { name: 'Language' }).selectOption('tr')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Futbol taktikleri' }),
  ).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Oyuncu adı' })).toBeVisible()
  await page.setViewportSize({ width: 320, height: 740 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page.screenshot({
    path: 'test-results/football-tactics-mobile.png',
    fullPage: true,
  })
})

test('supports touch dragging, cancellation and bounded keyboard movement', async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const player = page.getByRole('button', {
    name: 'Home player 1',
    exact: true,
  })
  await player.scrollIntoViewIfNeeded()
  const box = (await player.boundingBox())!
  const session = await context.newCDPSession(page)
  const touch = { x: box.x + 22, y: box.y + 22 }
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [touch],
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: touch.x + 45, y: touch.y - 60 }],
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(player).not.toHaveAttribute('style', /left: 50%/)
  await page.getByRole('button', { name: 'Reset positions' }).click()
  await player.scrollIntoViewIfNeeded()
  const resetBox = (await player.boundingBox())!
  const resetTouch = { x: resetBox.x + 22, y: resetBox.y + 22 }
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [resetTouch],
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: resetTouch.x - 40, y: resetTouch.y - 50 }],
  })
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchCancel',
    touchPoints: [],
  })
  await expect(player).toHaveAttribute('style', /left: 50%/)
  await player.focus()
  for (let index = 0; index < 15; index++)
    await page.keyboard.press('Shift+ArrowLeft')
  await expect(player).toHaveAttribute('style', /top: 96%/)
  for (let index = 0; index < 15; index++)
    await page.keyboard.press('Shift+ArrowUp')
  await expect(player).toHaveAttribute('style', /left: 4%/)
  await context.close()
})

test('shows manual names on both teams and keeps long labels inside the pitch on mobile', async ({
  page,
}) => {
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  for (const [side, number, name] of [
    ['Home', 1, 'Keeper'],
    ['Home', 2, 'Alex Extremely Long PlayerName'],
    ['Home', 6, 'Midfielder'],
    ['Home', 10, 'Forward'],
    ['Away', 1, 'Goalkeeper'],
    ['Away', 5, 'Çağlar Söyüncü'],
    ['Away', 10, 'Playmaker'],
  ] as const) {
    await page
      .getByRole('button', { name: `${side} player ${number}`, exact: true })
      .click()
    await page.getByRole('textbox', { name: 'Player name' }).fill(name)
    await expect(
      page
        .getByRole('button', { name: `${side} player ${number}, ${name}` })
        .locator('.tactics-player-name'),
    ).toContainText(name)
  }
  await page.screenshot({
    path: 'test-results/football-names-desktop.png',
    fullPage: true,
  })
  await page.setViewportSize({ width: 320, height: 740 })
  const name = 'Alex Extremely Long PlayerName'
  const marker = page.getByRole('button', { name: `Home player 2, ${name}` })
  await marker.click()
  const label = marker.locator('.tactics-player-name')
  await expect(label).toHaveAttribute('title', name)
  for (const x of ['4', '96']) {
    await marker.focus()
    for (let step = 0; step < 20; step++)
      await page.keyboard.press(
        x === '4' ? 'Shift+ArrowLeft' : 'Shift+ArrowRight',
      )
    for (let step = 0; step < 20; step++)
      await page.keyboard.press('Shift+ArrowDown')
    const pitch = (await page.locator('.tactics-pitch').boundingBox())!
    const bounds = (await label.boundingBox())!
    expect(bounds.x).toBeGreaterThanOrEqual(pitch.x)
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(pitch.x + pitch.width)
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(pitch.y + pitch.height)
  }
  await page.screenshot({
    path: 'test-results/football-names-mobile.png',
    fullPage: true,
  })
  await page.getByRole('textbox', { name: 'Player name' }).fill('')
  await expect(
    page
      .getByRole('button', { name: 'Home player 2', exact: true })
      .locator('.tactics-player-name'),
  ).toHaveText('#2 · DF')
})
