/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test'

test('gives wide side lists enough space and stacks them when the board would be squeezed', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1400 })
  await loadSquad(page, 'Alexandros Konstantinos Papadopoulos')
  await expect(
    page.locator('.tactics-scoreboard .tactics-board-team').first(),
  ).toContainText('Fixture FC')
  await expect(
    page.locator('.tactics-scoreboard .tactics-board-team').last(),
  ).toContainText('Away')
  const rail = await page.locator('.tactics-squad-rail--home').boundingBox()
  expect(rail?.width).toBeGreaterThanOrEqual(260)
  expect(
    (await page.locator('.tactics-squad-rail--away').boundingBox())?.width,
  ).toBeGreaterThanOrEqual(260)
  await page.setViewportSize({ width: 1920, height: 1400 })
  expect((await page.locator('.tactics-page').boundingBox())?.width).toBe(1920)
  const name = page
    .locator('.tactics-squad-rail--home button > span:not(.tactics-portrait)')
    .first()
  await expect(name).toContainText('Alexandros Konstantinos Papadopoulos')
  expect(
    await name.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true)
  await page.getByRole('combobox').first().selectOption('tr')
  await expect(
    page.locator('.tactics-scoreboard .tactics-board-team').first(),
  ).toContainText('Fixture FC')
  await expect(
    page.locator('.tactics-scoreboard .tactics-board-team').last(),
  ).toContainText('Deplasman')
  await page.setViewportSize({ width: 1100, height: 1400 })
  const narrowRail = await page
      .locator('.tactics-squad-rail--home')
      .boundingBox(),
    pitch = await page.locator('.tactics-pitch').boundingBox()
  expect(narrowRail!.y).toBeGreaterThan(pitch!.y + pitch!.height)
})

async function loadSquad(page: Page, reserveName = 'Reserve B') {
  await page.route('https://media.api-sports.io/**', (route) =>
    route.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==',
        'base64',
      ),
    }),
  )
  await page.route('**/api/football/teams?*', (route) =>
    route.fulfill({
      json: { teams: [{ id: 645, name: 'Fixture FC', country: 'Turkey' }] },
    }),
  )
  await page.route('**/api/football/squad?*', (route) =>
    route.fulfill({
      json: {
        provider: 'API-Football',
        fetchedAt: '2026-10-06T10:00:00Z',
        cached: true,
        team: { id: 645, name: 'Fixture FC' },
        players: [
          {
            id: 1,
            name: 'Keeper A',
            number: 1,
            position: 'Goalkeeper',
            photo: 'https://media.api-sports.io/football/players/1.png',
          },
          {
            id: 2,
            name: 'Defender A',
            number: 2,
            position: 'Defender',
            photo: 'https://media.api-sports.io/football/players/2.png',
          },
          {
            id: 3,
            name: reserveName,
            number: 18,
            position: 'Defender',
            photo: 'https://media.api-sports.io/football/players/3.png',
          },
        ],
      },
    }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await page
    .getByRole('region', { name: 'Home squad', exact: true })
    .getByRole('button', { name: 'Choose team' })
    .click()
  await page.getByRole('dialog').getByRole('searchbox').fill('Fixture')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Fixture FC · Turkey' })
    .click()
  await expect(page.getByRole('dialog')).toBeHidden()
  // The automatic fill assigns both defenders; free the reserve through manual naming.
  await page.getByRole('button', { name: /^Home player 3/ }).click()
  await page.getByRole('textbox', { name: 'Player name' }).fill('Manual')
  await page.evaluate(() => window.scrollTo(0, 0))
}

test('shows portraits in rails, picker and board with a failed-image fallback', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1400 })
  await loadSquad(page)
  const keeper = page.getByRole('button', { name: /^Home player 1,/ })
  await expect(keeper.locator('img')).toHaveAttribute(
    'src',
    'https://media.api-sports.io/football/players/1.png',
  )
  const reserve = page
    .locator('.tactics-squad-rail--home')
    .getByRole('button', { name: /Reserve B/ })
  await expect(reserve.locator('img')).toBeVisible()
  await page.getByText('Board settings', { exact: true }).click()
  await page.getByRole('checkbox', { name: 'Show player photos' }).uncheck()
  await expect(keeper.locator('img')).toHaveCount(0)
  await expect(keeper.locator('.tactics-portrait')).toHaveText('1')
  await expect(reserve.locator('img')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Show player photos' }).check()
  await expect(keeper.locator('img')).toBeVisible()
  await keeper.dblclick()
  await expect(
    page
      .getByRole('dialog')
      .getByRole('button', { name: /Reserve B/ })
      .locator('img'),
  ).toBeVisible()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Reserve B/ })
    .click()
  await expect(keeper.locator('img')).toHaveAttribute(
    'src',
    'https://media.api-sports.io/football/players/3.png',
  )
  await keeper.locator('img').dispatchEvent('error')
  await expect(keeper.locator('img')).toHaveCount(0)
  await expect(keeper.locator('.tactics-portrait')).toHaveText('18')
  await page.getByRole('textbox', { name: 'Player name' }).fill('Manual')
  await expect(keeper.locator('img')).toHaveCount(0)
})

test('drags an unassigned player onto a same-team circle without moving it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1400 })
  await loadSquad(page)
  const rail = page.locator('.tactics-squad-rail--home')
  await expect(rail.getByRole('button', { name: /Defender A/ })).toHaveCount(0)
  const reserve = rail.getByRole('button', { name: /Reserve B/ }),
    target = page.locator('[data-slot="home-2"]')
  const before = await target.getAttribute('style')
  const source = await reserve.boundingBox(),
    destination = await target.boundingBox()
  if (!source || !destination) throw Error('Missing drag targets')
  await page.mouse.move(
    source.x + source.width / 2,
    source.y + source.height / 2,
  )
  await page.mouse.down()
  await page.mouse.move(
    destination.x + destination.width / 2,
    destination.y + destination.height / 2,
    { steps: 8 },
  )
  await expect(target).toHaveAttribute('data-drop-target', 'true')
  await page.mouse.up()
  await expect(target).toHaveAttribute('aria-label', /Reserve B/)
  await expect(target).toHaveAttribute('style', before!)
  await expect(rail.getByRole('button', { name: /Reserve B/ })).toHaveCount(0)
  await expect(rail.getByRole('button', { name: /Defender A/ })).toBeVisible()
  await rail.getByRole('button', { name: /Defender A/ }).click()
  await page.locator('[data-slot="away-2"]').click()
  await expect(page.locator('[data-slot="away-2"]')).not.toHaveAttribute(
    'aria-label',
    /Defender A/,
  )
  await target.focus()
  await page.keyboard.press('Enter')
  await expect(target).toHaveAttribute('aria-label', /Defender A/)
  await page.evaluate(() => window.scrollTo(0, 0))
  const assigned = await target.boundingBox(),
    list = await rail.boundingBox()
  if (!assigned || !list) throw Error('Missing return targets')
  await page.mouse.move(
    assigned.x + assigned.width / 2,
    assigned.y + assigned.height / 2,
  )
  await page.mouse.down()
  await page.mouse.move(list.x + list.width / 2, list.y + 30, { steps: 8 })
  await expect(rail).toHaveAttribute('data-return-target', 'true')
  await expect(page.locator('.tactics-roster-drag-preview')).toBeVisible()
  await page.mouse.up()
  await expect(target).toHaveAttribute('aria-label', 'Home player 2')
  await expect(target).toHaveAttribute('style', before!)
  await expect(rail.getByRole('button', { name: /Defender A/ })).toBeVisible()
  await page.locator('[data-slot="home-1"]').click()
  await page
    .getByRole('button', { name: 'Return player to squad', exact: true })
    .click()
  await expect(rail.getByRole('button', { name: /Keeper A/ })).toBeVisible()
})

test('touch drop cancellation preserves the roster and mobile selection works', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await loadSquad(page)
  const rail = page.locator('.tactics-squad-rail--home'),
    reserve = rail.getByRole('button', { name: /Reserve B/ }),
    target = page.locator('[data-slot="home-2"]')
  await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  if (!box) throw Error('Missing target')
  const start = {
    pointerId: 1,
    pointerType: 'touch',
    isPrimary: true,
    button: 0,
    clientX: 10,
    clientY: 10,
  }
  await reserve.dispatchEvent('pointerdown', start)
  await reserve.dispatchEvent('pointermove', {
    ...start,
    clientX: box.x + box.width / 2,
    clientY: box.y + box.height / 2,
  })
  await reserve.dispatchEvent('pointercancel', start)
  await expect(target).not.toHaveAttribute('aria-label', /Reserve B/)
  await reserve.click()
  // Cancellation suppresses a synthetic click; a second tap selects normally.
  if ((await reserve.getAttribute('aria-pressed')) === 'false')
    await reserve.click()
  await target.click()
  await expect(target).toHaveAttribute('aria-label', /Reserve B/)
})
