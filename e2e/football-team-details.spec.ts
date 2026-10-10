import { expect, test } from '@playwright/test'

test('uses selected identity, flags, shirt numbers, positions and an editable stadium in both modes', async ({
  page,
}) => {
  await page.route('**/api/football/teams?*', (route) =>
    route.fulfill({
      json: {
        teams: [
          {
            id: 645,
            name: 'Galatasaray',
            country: 'Turkey',
            logo: 'https://media.api-sports.io/football/teams/645.png',
            stadium: 'Home Stadium',
          },
        ],
      },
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
          { id: 1, name: 'Keeper', number: 25, position: 'Goalkeeper' },
        ],
      },
    }),
  )
  await page.route('https://media.api-sports.io/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="18"><rect width="24" height="18" fill="red"/></svg>',
    }),
  )
  await page.goto('/football-tactics')
  await page.getByRole('combobox').first().selectOption('en')
  await expect(
    page.locator('.tactics-board-tools .tactics-stadium'),
  ).toBeVisible()
  async function selectHome() {
    await page.locator('.tactics-scoreboard-team-button').first().click()
    await page.getByRole('searchbox', { name: 'Team search' }).fill('Gala')
    await expect(
      page.getByRole('dialog').getByRole('img', { name: 'Turkey' }),
    ).toBeVisible()
    const result = page.getByRole('button', { name: 'Galatasaray · Turkey' })
    const nameBounds = (await result.locator('span').first().boundingBox())!
    const countryBounds = (await result
      .locator('.tactics-club-country')
      .boundingBox())!
    expect(
      Math.abs(
        nameBounds.y +
          nameBounds.height / 2 -
          countryBounds.y -
          countryBounds.height / 2,
      ),
    ).toBeLessThan(2)
    await page.getByRole('button', { name: 'Galatasaray · Turkey' }).click()
  }
  await selectHome()
  const home = page.locator('.tactics-scoreboard-team-button').first()
  await expect(home).toHaveText('Galatasaray')
  await expect(home.locator('.tactics-team-crest')).toBeVisible()
  await expect(home.getByRole('img', { name: 'Turkey' })).toBeVisible()
  await expect(
    page.getByRole('textbox', { name: 'Stadium', exact: true }),
  ).toHaveValue('Home Stadium')
  await expect(
    page.locator('[data-slot="home-1"] .tactics-player-details'),
  ).toHaveText('#25 · GK')
  await page
    .getByRole('textbox', { name: 'Stadium', exact: true })
    .fill('Neutral Stadium')
  await page.setViewportSize({ width: 320, height: 740 })
  await selectHome()
  await page.getByRole('button', { name: 'Streaming', exact: true }).click()
  const stadiumBounds = (await page.locator('.tactics-stadium').boundingBox())!
  const exitBounds = (await page
    .getByRole('button', { name: 'Exit streaming', exact: true })
    .boundingBox())!
  expect(stadiumBounds.x).toBeLessThan(exitBounds.x)
  await expect(
    page.getByRole('textbox', { name: 'Stadium', exact: true }),
  ).toHaveValue('Home Stadium')
  await page
    .getByRole('textbox', { name: 'Stadium', exact: true })
    .fill('Final Stadium')
  await page
    .getByRole('button', { name: 'Exit streaming', exact: true })
    .click()
  await expect(
    page.getByRole('textbox', { name: 'Stadium', exact: true }),
  ).toHaveValue('Final Stadium')
})
