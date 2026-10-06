/// <reference lib="dom" />
import { expect, test } from '@playwright/test'

const squad = {
  provider: 'API-Football',
  fetchedAt: '2026-10-06T10:00:00.000Z',
  cached: false,
  team: { id: 645, name: 'Galatasaray' },
  players: [
    { id: 1, name: 'Test Keeper', number: 1, position: 'Goalkeeper' },
    { id: 2, name: 'Test Defender', number: 4, position: 'Defender' },
  ],
}

test('searches and fetches a squad, assigns a player without moving markers, and keeps teams independent', async ({
  page,
}) => {
  await page.route('**/api/football/teams?*', (route) =>
    route.fulfill({
      json: { teams: [{ id: 645, name: 'Galatasaray', country: 'Turkey' }] },
    }),
  )
  await page.route('**/api/football/squad?*', (route) =>
    route.fulfill({ json: squad }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const home = page.getByRole('region', { name: 'Home squad', exact: true })
  await home.getByRole('button', { name: 'Choose team' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('searchbox', { name: 'Team search' }).fill('Gala')
  await dialog.getByRole('button', { name: 'Galatasaray · Turkey' }).click()
  await expect(dialog).toBeHidden()
  await expect(home.getByRole('button', { name: 'Change team' })).toBeFocused()
  await expect(home).toContainText('API-Football')
  await expect(home).toContainText('2 players')
  const marker = page.getByRole('button', {
    name: 'Home player 1, Test Keeper',
    exact: true,
  })
  const before = await marker.getAttribute('style')
  await page
    .getByRole('combobox', { name: 'Assign squad player' })
    .selectOption('1')
  await expect(page.getByRole('textbox', { name: 'Player name' })).toHaveValue(
    'Test Keeper',
  )
  await expect(
    page.getByRole('button', { name: 'Home player 1, Test Keeper' }),
  ).toHaveAttribute('style', before!)
  await expect(
    page
      .getByRole('button', { name: 'Home player 1, Test Keeper' })
      .locator('.tactics-player-name'),
  ).toBeVisible()
  await page
    .getByRole('button', { name: 'Home player 2, Test Defender', exact: true })
    .click()
  await expect(
    page.getByRole('option', { name: 'Test Keeper · Goalkeeper · #1' }),
  ).toHaveAttribute('disabled', '')
  await page.getByRole('button', { name: 'Away player 1', exact: true }).click()
  await expect(
    page.getByRole('combobox', { name: 'Assign squad player' }),
  ).toBeHidden()
  await page.getByRole('combobox').first().selectOption('tr')
  await page.setViewportSize({ width: 320, height: 740 })
  await expect(
    page.getByRole('region', { name: 'Ev sahibi kadrosu' }),
  ).toContainText('Galatasaray')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page.screenshot({
    path: 'test-results/football-squads-mobile.png',
    fullPage: true,
  })
})

test('reports empty results, unavailable squads and retries without losing the existing board', async ({
  page,
}) => {
  let search = 0,
    load = 0
  await page.route('**/api/football/teams?*', (route) =>
    route.fulfill({
      json: {
        teams:
          search++ === 0
            ? []
            : [{ id: 645, name: 'Galatasaray', country: 'Turkey' }],
      },
    }),
  )
  await page.route('**/api/football/squad?*', (route) =>
    ++load === 1
      ? route.fulfill({ status: 503, json: { error: 'unavailable' } })
      : route.fulfill({ json: squad }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const home = page.getByRole('region', { name: 'Home squad', exact: true })
  await home.getByRole('button', { name: 'Choose team' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('searchbox', { name: 'Team search' }).fill('Gala')
  await expect(dialog).toContainText('No teams found')
  await dialog.getByRole('searchbox').fill('Galat')
  await dialog.getByRole('button', { name: 'Galatasaray · Turkey' }).click()
  await expect(dialog).toContainText('Squad service is unavailable')
  await expect(page.locator('.tactics-player')).toHaveCount(22)
  await dialog.getByRole('button', { name: 'Retry' }).click()
  await expect(home).toContainText('2 players')
})

test('offers wider search and labels stale saved squads in both languages', async ({
  page,
}) => {
  let wider = false
  await page.route('**/api/football/teams?*', (route) => {
    wider =
      new URL(route.request().url()).searchParams.get('scope') === 'provider'
    return route.fulfill({
      json: {
        local: !wider,
        teams: [{ id: 645, name: 'Galatasaray', country: 'Turkey' }],
      },
    })
  })
  await page.route('**/api/football/squad?*', (route) =>
    route.fulfill({ json: { ...squad, cached: true, stale: true } }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const home = page.getByRole('region', { name: 'Home squad', exact: true })
  await home.getByRole('button', { name: 'Choose team' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('searchbox').fill('Gala')
  await expect(dialog).toContainText('Saved teams')
  await dialog.getByRole('button', { name: 'Search more teams' }).click()
  await expect.poll(() => wider).toBe(true)
  await dialog.getByRole('button', { name: 'Galatasaray · Turkey' }).click()
  await expect(home).toContainText('Older saved squad')
  await expect(home).toContainText('Last fetched')
  await page.getByRole('combobox').first().selectOption('tr')
  await expect(
    page.getByRole('region', { name: 'Ev sahibi kadrosu' }),
  ).toContainText('Daha eski kayıtlı kadro')
})

test('popup waits for typing, contains keyboard focus and closes on Escape without changing the board', async ({
  page,
}) => {
  let searches = 0
  await page.route('**/api/football/teams?*', (route) => {
    searches++
    return route.fulfill({
      json: { teams: [{ id: 645, name: 'Galatasaray', country: 'Turkey' }] },
    })
  })
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  const home = page.getByRole('region', { name: 'Home squad', exact: true })
  const opener = home.getByRole('button', { name: 'Choose team' })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'Home Team search' })
  const input = dialog.getByRole('searchbox')
  await expect(input).toBeFocused()
  await input.fill('Ga')
  await page.waitForTimeout(700)
  expect(searches).toBe(0)
  await input.pressSequentially('latasaray', { delay: 40 })
  await expect(
    dialog.getByRole('button', { name: 'Galatasaray · Turkey' }),
  ).toBeVisible()
  expect(searches).toBe(1)
  await input.press('Enter')
  await page.waitForTimeout(700)
  expect(searches).toBe(1)
  await dialog.getByRole('button', { name: 'Search more teams' }).focus()
  await page.keyboard.press('Tab')
  await expect(
    dialog.getByRole('button', { name: 'Close team search' }),
  ).toBeFocused()
  await page.screenshot({ path: 'test-results/football-search-desktop.png' })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  await expect(page.locator('.tactics-player')).toHaveCount(22)
  await page.getByRole('combobox').first().selectOption('tr')
  await page.setViewportSize({ width: 320, height: 740 })
  await page
    .getByRole('region', { name: 'Deplasman kadrosu' })
    .getByRole('button', { name: 'Takım seç' })
    .click()
  const mobile = page.getByRole('dialog', { name: 'Deplasman Takım arama' })
  await mobile.getByRole('searchbox').fill('Gala')
  await expect(
    mobile.getByRole('button', { name: 'Galatasaray · Turkey' }),
  ).toBeVisible()
  const box = (await mobile.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  await page.screenshot({ path: 'test-results/football-search-mobile.png' })
  await mobile.getByRole('button', { name: 'Takım aramayı kapat' }).click()
  await expect(mobile).toBeHidden()
})
