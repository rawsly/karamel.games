/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test'
const players = [
  [1, 'Keeper A', 'Goalkeeper'],
  [2, 'Keeper B', 'Goalkeeper'],
  [3, 'Defender A', 'Defender'],
  [4, 'Defender B', 'Defender'],
  [5, 'Defender C', 'Defender'],
  [6, 'Defender D', 'Defender'],
  [7, 'Defender Reserve', 'Defender'],
  [8, 'Midfielder A', 'Midfielder'],
  [9, 'Midfielder B', 'Midfielder'],
  [10, 'Midfielder C', 'Midfielder'],
  [11, 'Midfielder Reserve', 'Midfielder'],
  [12, 'Attacker A', 'Attacker'],
  [13, 'Attacker B', 'Attacker'],
  [14, 'Attacker C', 'Attacker'],
  [15, 'Attacker Reserve', 'Attacker'],
].map(([id, name, position]) => ({ id, name, position, number: id }))
async function setup(page: Page) {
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
        players,
      },
    }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
}
async function load(page: Page, side = 'Home') {
  await page
    .getByRole('region', { name: `${side} squad`, exact: true })
    .getByRole('button', { name: 'Choose team' })
    .click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('searchbox').fill('Fixture')
  await dialog.getByRole('button', { name: 'Fixture FC · Turkey' }).click()
  await expect(dialog).toBeHidden()
}
test('prefills matching positions, chooses a replacement on double-click and prevents duplicate assignments', async ({
  page,
}) => {
  await setup(page)
  await load(page)
  await expect(page.getByRole('slider')).toHaveCount(0)
  for (const [number, name] of [
    [1, 'Keeper A'],
    [2, 'Defender A'],
    [6, 'Midfielder A'],
    [9, 'Attacker A'],
  ] as const)
    await expect(
      page.getByRole('button', {
        name: `Home player ${number}, ${name}`,
        exact: true,
      }),
    ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Away player 1', exact: true }),
  ).toBeVisible()
  const keeper = page.getByRole('button', {
    name: 'Home player 1, Keeper A',
    exact: true,
  })
  const before = await keeper.getAttribute('style')
  await keeper.dblclick()
  const picker = page.getByRole('dialog', {
    name: 'Home player 1 · Choose player',
  })
  await expect(
    picker.getByRole('heading', { name: 'Suggested for this position' }),
  ).toBeVisible()
  await expect(
    picker.getByRole('button', {
      name: 'Defender A · Defender · #3 · Already on the board',
    }),
  ).toBeDisabled()
  await page.screenshot({
    path: 'test-results/football-player-picker-desktop.png',
  })
  await picker
    .getByRole('button', { name: 'Keeper B · Goalkeeper · #2' })
    .click()
  const replacement = page.getByRole('button', {
    name: 'Home player 1, Keeper B',
    exact: true,
  })
  await expect(replacement).toHaveAttribute('style', before!)
  await expect(replacement).toBeFocused()
  await replacement.press('Enter')
  await expect(picker).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(replacement).toBeFocused()
  await load(page, 'Away')
  await expect(
    page.getByRole('button', { name: 'Away player 1, Keeper A', exact: true }),
  ).toBeVisible()
})
test('preserves manual names and positions while prefilling and supports a Turkish mobile player picker', async ({
  page,
}) => {
  await setup(page)
  const captain = page.getByRole('button', {
    name: 'Home player 2',
    exact: true,
  })
  await captain.click()
  await captain.press('ArrowRight')
  const before = await captain.getAttribute('style')
  await page.getByRole('textbox', { name: 'Player name' }).fill('My Captain')
  await load(page)
  await expect(
    page.getByRole('button', { name: 'Home player 2, My Captain' }),
  ).toHaveAttribute('style', before!)
  await page.getByRole('combobox').first().selectOption('tr')
  await page.setViewportSize({ width: 320, height: 740 })
  await page.getByRole('button', { name: 'Oyuncu seç', exact: true }).click()
  const picker = page.getByRole('dialog', {
    name: 'Ev sahibi oyuncu 2 · Oyuncu seç',
  })
  await expect(
    picker.getByRole('heading', { name: 'Bu konum için önerilenler' }),
  ).toBeVisible()
  const bounds = (await picker.boundingBox())!
  expect(bounds.x).toBeGreaterThanOrEqual(0)
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320)
  await page.screenshot({
    path: 'test-results/football-player-picker-mobile.png',
  })
  await picker
    .getByRole('button', { name: 'Defender Reserve · Defender · #7' })
    .click()
  await expect(
    page.getByRole('button', { name: 'Ev sahibi oyuncu 2, Defender Reserve' }),
  ).toHaveAttribute('style', before!)
})
test('double-click without a squad offers guidance and preserves the manual board', async ({
  page,
}) => {
  await setup(page)
  await page
    .getByRole('button', { name: 'Home player 1', exact: true })
    .dblclick()
  const picker = page.getByRole('dialog')
  await expect(picker).toContainText('Choose a team first')
  await picker.getByRole('button', { name: 'Close player picker' }).click()
  await expect(page.locator('.tactics-player')).toHaveCount(22)
})

test('filters squad locally and keeps the header fixed while results scroll', async ({
  page,
}) => {
  await setup(page)
  await load(page)
  await page
    .getByRole('button', { name: 'Home player 1, Keeper A', exact: true })
    .dblclick()
  const dialog = page.getByRole('dialog')
  const header = dialog.locator('.tactics-search-header')
  const before = await header.boundingBox()
  await dialog.locator('.tactics-player-results').evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  expect(
    await dialog
      .locator('.tactics-player-results')
      .evaluate((el) => el.scrollTop),
  ).toBeGreaterThan(0)
  expect((await header.boundingBox())?.y).toBe(before?.y)
  await page.screenshot({
    path: 'test-results/football-player-picker-scrolled.png',
  })
  await dialog
    .getByRole('searchbox', { name: 'Search squad players' })
    .fill('reserve')
  await expect(dialog.getByRole('button', { name: /Reserve/ })).toHaveCount(3)
  await expect(dialog.getByRole('button', { name: /Keeper A/ })).toHaveCount(0)
  await dialog.getByRole('searchbox').fill('no match')
  await expect(
    dialog.getByText('No players found. Try another name.'),
  ).toBeVisible()
})

test('searches outside the squad explicitly and keeps custom players after selecting a team', async ({
  page,
}) => {
  await setup(page)
  let requests = 0
  await page.route('**/api/football/players?*', (route) => {
    requests++
    expect(new URL(route.request().url()).searchParams.get('search')).toBe(
      'Alex Example',
    )
    return route.fulfill({
      json: {
        provider: 'API-Football',
        cached: true,
        fetchedAt: '2026-10-06T10:00:00Z',
        page: 1,
        hasMore: false,
        players: [{ id: 77, name: 'Alex Example', number: null, position: '' }],
      },
    })
  })
  const marker = page.getByRole('button', {
    name: 'Home player 2',
    exact: true,
  })
  const position = await marker.getAttribute('style')
  await marker.dblclick()
  const dialog = page.getByRole('dialog')
  await dialog
    .getByRole('button', { name: 'Search all players', exact: true })
    .click()
  await dialog
    .getByRole('searchbox', { name: 'Player name or surname' })
    .fill('Alex Example')
  expect(requests).toBe(0)
  await dialog
    .getByRole('button', { name: 'Search players', exact: true })
    .click()
  await expect(
    dialog.getByRole('button', { name: 'Alex Example', exact: true }),
  ).toBeVisible()
  await page.screenshot({
    path: 'test-results/football-player-search-desktop.png',
  })
  await dialog
    .getByRole('button', { name: 'Alex Example', exact: true })
    .click()
  await expect(
    page.getByRole('button', {
      name: 'Home player 2, Alex Example',
      exact: true,
    }),
  ).toHaveAttribute('style', position!)
  await load(page)
  await expect(
    page.getByRole('button', {
      name: 'Home player 2, Alex Example',
      exact: true,
    }),
  ).toBeVisible()
  expect(requests).toBe(1)
})

test('supports Turkish mobile wider search and disables an already assigned custom player', async ({
  page,
}) => {
  await setup(page)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.getByRole('combobox').first().selectOption('tr')
  await page.route('**/api/football/players?*', (route) =>
    route.fulfill({
      json: {
        provider: 'API-Football',
        cached: true,
        fetchedAt: '2026-10-06T10:00:00Z',
        page: 1,
        hasMore: false,
        players: [{ id: 77, name: 'Alex Example', number: null, position: '' }],
      },
    }),
  )
  await page
    .getByRole('button', { name: 'Ev sahibi oyuncu 2', exact: true })
    .click()
  await page.getByRole('button', { name: 'Oyuncu seç', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Tüm oyuncularda ara' }).click()
  await dialog
    .getByRole('searchbox', { name: 'Oyuncunun adı veya soyadı' })
    .fill('Example')
  await dialog.getByRole('searchbox').press('Enter')
  await expect(
    dialog.getByRole('button', { name: 'Alex Example', exact: true }),
  ).toBeVisible()
  const bounds = (await dialog.boundingBox())!
  expect(bounds.x).toBeGreaterThanOrEqual(0)
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320)
  await page.screenshot({
    path: 'test-results/football-player-search-mobile.png',
  })
  await dialog
    .getByRole('button', { name: 'Alex Example', exact: true })
    .click()
  await page
    .getByRole('button', { name: 'Ev sahibi oyuncu 3', exact: true })
    .click()
  await page.getByRole('button', { name: 'Oyuncu seç', exact: true }).click()
  await dialog.getByRole('button', { name: 'Tüm oyuncularda ara' }).click()
  await dialog.getByRole('searchbox').fill('Example')
  await dialog.getByRole('searchbox').press('Enter')
  await expect(
    dialog.getByRole('button', { name: 'Alex Example · Zaten tahtada' }),
  ).toBeDisabled()
  await dialog.getByRole('searchbox').press('Escape')
  await expect(dialog).toBeHidden()
})

test('shows chosen teams on the board and supports colors and added presets on mobile', async ({
  page,
}) => {
  await setup(page)
  await load(page)
  await load(page, 'Away')
  const board = page.getByRole('region', {
    name: 'Football tactics pitch',
    exact: true,
  })
  await expect(board.locator('.tactics-scoreboard')).toContainText('Fixture FC')
  await expect(board.locator('.tactics-scoreboard')).toContainText('Fixture FC')
  await page.getByText('Board settings', { exact: true }).click()
  await page.getByLabel('Home color', { exact: true }).fill('#0000ff')
  await page.getByLabel('Away color', { exact: true }).fill('#ffffff')
  await page
    .getByRole('combobox', { name: 'Home formation' })
    .selectOption('4-1-2-1-2')
  await page
    .getByRole('combobox', { name: 'Away formation' })
    .selectOption('3-4-2-1')
  await expect(
    page.getByRole('button', { name: 'Home player 1, Keeper A', exact: true }),
  ).toHaveCSS('background-color', 'rgb(0, 0, 255)')
  await expect(
    page.getByRole('button', { name: 'Home player 1, Keeper A', exact: true }),
  ).toHaveCSS('color', 'rgb(255, 255, 255)')
  await page.getByRole('button', { name: 'Reset positions' }).click()
  await expect(page.getByLabel('Home color', { exact: true })).toHaveValue(
    '#0000ff',
  )
  await page.setViewportSize({ width: 320, height: 740 })
  await expect(page.locator('.tactics-player--home > span').first()).toHaveCSS(
    'background-color',
    'rgb(0, 0, 255)',
  )
  await expect(page.locator('.tactics-player--away > span').first()).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  )
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await board.screenshot({
    path: 'test-results/football-team-colors-mobile.png',
  })
  await page.getByRole('checkbox', { name: 'Show opposition' }).uncheck()
  await expect(board.locator('.tactics-scoreboard')).not.toContainText('Away')
})

test('repairs cached player names in the picker and board without losing accents', async ({
  page,
}) => {
  await setup(page)
  await page.route('**/api/football/squad?*', (route) =>
    route.fulfill({
      json: {
        provider: 'API-Football',
        cached: true,
        fetchedAt: '2026-10-06T10:00:00Z',
        team: { id: 645, name: 'Fenerbahçe' },
        players: [
          {
            id: 77,
            name: 'O. Mimovi\u00c4\u0087',
            position: 'Defender',
            number: 2,
          },
        ],
      },
    }),
  )
  await load(page)
  await expect(
    page.getByRole('button', {
      name: 'Home player 2, O. Mimović',
      exact: true,
    }),
  ).toBeVisible()
  await expect(page.locator('.tactics-scoreboard')).toContainText('Fenerbahçe')
  await page
    .getByRole('button', { name: 'Home player 2, O. Mimović', exact: true })
    .dblclick()
  await expect(
    page
      .getByRole('dialog')
      .getByRole('button', { name: 'O. Mimović · Defender · #2', exact: true }),
  ).toBeVisible()
})
