/// <reference lib="dom" />

import { expect, test } from '@playwright/test'

test('radio space backdrop decorates the globe without blocking controls', async ({
  page,
}) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/world-radio')
  const backdrop = page.getByTestId('radio-space-backdrop')
  await expect(backdrop).toHaveAttribute('aria-hidden', 'true')
  await expect(backdrop).toHaveCSS('pointer-events', 'none')
  for (const body of ['sun', 'moon', 'planet']) {
    await expect(
      backdrop.locator(`[data-celestial-body="${body}"]`),
    ).toBeVisible()
  }
  await page.screenshot({ path: 'test-results/radio-space-desktop.png' })
  await page.getByRole('button', { name: /play radio paradise/i }).click()
  await expect(
    page.getByRole('region', { name: /now playing/i }),
  ).toContainText('Radio Paradise')
  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(backdrop.locator('[data-celestial-body="moon"]')).toHaveCSS(
    'animation-name',
    'none',
  )
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page.screenshot({ path: 'test-results/radio-space-mobile.png' })
})

test('desktop shortcut guide fills the space beneath the station list', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.goto('/world-radio')
  const guide = page.getByRole('region', { name: 'Keyboard shortcuts' })
  await expect(guide).toBeVisible()
  const list = page.getByRole('list', { name: /pick a.*station/i })
  const player = page.getByRole('region', { name: /now playing/i })
  const guideBox = (await guide.boundingBox())!
  const listBox = (await list.boundingBox())!
  const playerBox = (await player.boundingBox())!
  expect(guideBox.y).toBeGreaterThanOrEqual(listBox.y + listBox.height)
  expect(guideBox.y + guideBox.height).toBeLessThanOrEqual(playerBox.y)
  await expect(guide.locator('kbd')).toHaveCount(4)
  await page.getByRole('button', { name: /play radio paradise/i }).click()
  await expect(
    page.getByRole('button', { name: 'All countries' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Retry directory' }),
  ).toBeVisible()
  const selectedGuideBox = (await guide.boundingBox())!
  const selectedPlayerBox = (await player.boundingBox())!
  expect(selectedGuideBox.y + selectedGuideBox.height).toBeLessThanOrEqual(
    selectedPlayerBox.y,
  )
  await page.screenshot({ path: 'test-results/radio-shortcut-guide.png' })
})

test('radio search supports slash, keyboard focus, and Escape', async ({
  page,
}) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.goto('/world-radio')
  await expect(
    page.getByRole('button', { name: 'Search stations' }),
  ).toBeVisible()
  await page.keyboard.press('/')
  const dialog = page.getByRole('dialog', { name: 'Search stations' })
  await expect(dialog).toBeVisible()
  const input = dialog.getByRole('searchbox')
  await expect(input).toBeFocused()
  await input.fill('Seattle')
  await expect(
    dialog.getByRole('button', { name: 'Listen to KEXP 90.3 FM' }),
  ).toBeVisible()
  await expect(
    dialog.getByRole('button', { name: /Listen to Radio Paradise/ }),
  ).toHaveCount(0)
  for (let index = 0; index < 5; index++) {
    await page.keyboard.press('Tab')
    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement),
      ),
    ).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: 'Search stations' }).click()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Search stations' }),
  ).toBeFocused()
})

test('a visitor opens and explores Worldwide Radio', async ({ page }) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.goto('/')

  await page.getByRole('link', { name: /explore worldwide radio/i }).click()

  await expect(page).toHaveURL('/world-radio')
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /the whole world is on the dial/i,
    }),
  ).toBeVisible()
  await expect(
    page.getByRole('img', { name: /interactive 3d world map/i }),
  ).toBeVisible()
  await expect(page.getByText(/drag to explore.*scroll to zoom/i)).toBeVisible()
  await expect(page.getByText(/karamel is listening/i)).toBeVisible()
  await expect(page.getByText(/follow the paw prints/i)).toBeVisible()
  await page.getByRole('button', { name: /play radio paradise/i }).click()
  await expect(
    page.getByRole('region', { name: /now playing/i }),
  ).toContainText('Radio Paradise')
  await page.getByRole('button', { name: /stop station/i }).click()
  await expect(
    page.getByRole('region', { name: /now playing/i }),
  ).toContainText(/nothing playing/i)
  await expect(page.getByRole('banner')).toHaveCount(0)
  await expect(page.getByRole('contentinfo')).toHaveCount(0)
})

test('Worldwide Radio player controls do not overlap on a narrow screen', async ({
  page,
}) => {
  await page.route('https://*.api.radio-browser.info/**', (route) =>
    route.abort(),
  )
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/world-radio')
  await page.getByRole('button', { name: /play radio paradise/i }).click()

  const details = page.getByTestId('world-radio-player-details')
  const actions = page.getByTestId('world-radio-player-actions')
  await expect(details).toBeVisible()
  await expect(actions).toBeVisible()

  const [detailsBox, actionsBox] = await Promise.all([
    details.boundingBox(),
    actions.boundingBox(),
  ])
  expect(detailsBox).not.toBeNull()
  expect(actionsBox).not.toBeNull()
  const detailsOverlapActions =
    detailsBox!.x < actionsBox!.x + actionsBox!.width &&
    detailsBox!.x + detailsBox!.width > actionsBox!.x &&
    detailsBox!.y < actionsBox!.y + actionsBox!.height &&
    detailsBox!.y + detailsBox!.height > actionsBox!.y
  expect(detailsOverlapActions).toBe(false)

  const player = page.getByRole('region', { name: /now playing/i })
  const volume = page.getByRole('slider', { name: /volume/i })
  const shortcuts = page.getByRole('region', { name: 'Keyboard shortcuts' })
  const [playerBox, volumeBox, shortcutsBox] = await Promise.all([
    player.boundingBox(),
    volume.boundingBox(),
    shortcuts.boundingBox(),
  ])
  expect(playerBox).not.toBeNull()
  expect(volumeBox).not.toBeNull()
  expect(shortcutsBox).not.toBeNull()
  expect(volumeBox!.x).toBeGreaterThanOrEqual(playerBox!.x)
  expect(volumeBox!.x + volumeBox!.width).toBeLessThanOrEqual(
    playerBox!.x + playerBox!.width,
  )
  expect(shortcutsBox!.y + shortcutsBox!.height).toBeLessThanOrEqual(
    playerBox!.y + playerBox!.height,
  )
})

test('Worldwide Radio places its listening cat above the player actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/world-radio')
  await page.getByRole('button', { name: /play radio paradise/i }).click()

  const player = page.getByRole('region', { name: /now playing/i })
  const host = page.getByTestId('world-radio-host')
  const actions = page.getByTestId('world-radio-player-actions')
  await expect(host).toBeVisible()
  await expect(player).toContainText(/karamel is listening/i)

  const [playerBox, hostBox, actionsBox] = await Promise.all([
    player.boundingBox(),
    host.boundingBox(),
    actions.boundingBox(),
  ])
  expect(playerBox).not.toBeNull()
  expect(hostBox).not.toBeNull()
  expect(actionsBox).not.toBeNull()
  expect(hostBox!.x).toBeGreaterThanOrEqual(playerBox!.x)
  expect(hostBox!.x + hostBox!.width).toBeLessThanOrEqual(
    playerBox!.x + playerBox!.width,
  )
  expect(hostBox!.y + hostBox!.height).toBeLessThanOrEqual(actionsBox!.y)
})

test('Worldwide Radio keeps volume in the playback action row', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/world-radio')

  const controls = page.getByTestId('world-radio-player-controls')
  const actions = page.getByTestId('world-radio-player-actions')
  const volume = page.getByRole('slider', { name: /volume/i })
  await expect(controls).toContainText('35%')
  await expect(controls.getByText('Volume', { exact: true })).toHaveCount(0)

  const [actionsBox, volumeBox] = await Promise.all([
    actions.boundingBox(),
    volume.boundingBox(),
  ])
  expect(actionsBox).not.toBeNull()
  expect(volumeBox).not.toBeNull()
  const actionCenter = actionsBox!.y + actionsBox!.height / 2
  const volumeCenter = volumeBox!.y + volumeBox!.height / 2
  expect(Math.abs(actionCenter - volumeCenter)).toBeLessThanOrEqual(2)
})

test('a visitor discovers and opens the daily Sudoku', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: /play karamel sudoku/i }).click()

  await expect(page).toHaveURL('/sudoku')
  await expect(
    page.getByRole('heading', { level: 1, name: /karamel sudoku/i }),
  ).toBeVisible()
  await expect(
    page.getByRole('grid', { name: /daily sudoku board/i }),
  ).toBeVisible()

  const titleBox = await page
    .getByRole('heading', { level: 1, name: /karamel sudoku/i })
    .boundingBox()
  const boardBox = await page
    .getByRole('grid', { name: /daily sudoku board/i })
    .boundingBox()
  expect(titleBox).not.toBeNull()
  expect(boardBox).not.toBeNull()
  expect(Math.abs(titleBox!.x - boardBox!.x)).toBeLessThan(1)

  const firstEmptyCell = page.getByRole('gridcell', { name: /empty/i }).first()
  const emptyCellIndex = await firstEmptyCell.evaluate((cell) =>
    Array.from(cell.parentElement!.children).indexOf(cell),
  )
  const emptyCell = page.getByRole('gridcell').nth(emptyCellIndex)
  await emptyCell.click()
  await page.getByRole('button', { name: /notes mode/i }).click()
  await page.getByRole('button', { name: '4' }).click()
  await expect(emptyCell).toHaveAttribute('aria-label', /notes 4/i)

  const notedBox = await emptyCell.boundingBox()
  const neighboringBox = await page
    .getByRole('gridcell', { name: /empty/i })
    .nth(1)
    .boundingBox()
  expect(notedBox).not.toBeNull()
  expect(neighboringBox).not.toBeNull()
  expect(Math.abs(notedBox!.width - neighboringBox!.width)).toBeLessThan(1)
  expect(Math.abs(notedBox!.height - neighboringBox!.height)).toBeLessThan(1)

  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur())
  const scrollBeforeSpace = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('Space')
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBe(scrollBeforeSpace)
  await expect(
    page.getByRole('button', { name: /notes mode off/i }),
  ).toHaveAttribute('aria-pressed', 'false')
  await emptyCell.click()
  await page.keyboard.press('7')
  await expect(emptyCell).toHaveAttribute('aria-label', /, 7(?:,|$)/i)
  await page.keyboard.press('c')
  await expect(emptyCell).toHaveAttribute('aria-label', /empty/i)

  await page.keyboard.press('6')
  await expect(emptyCell).toHaveAttribute('aria-label', /, 6(?:,|$)/i)
  await page.getByRole('button', { name: /clear board/i }).click()
  const clearDialog = page.getByRole('dialog', {
    name: /clear today's board/i,
  })
  await expect(clearDialog).toBeVisible()
  await clearDialog.getByRole('button', { name: /yes, clear board/i }).click()
  await expect(emptyCell).toHaveAttribute('aria-label', /empty/i)

  await page.getByRole('button', { name: /feed karamel to unlock/i }).click()
  await expect(page.getByRole('status')).toContainText(/munch/i)
  await expect(page.getByTestId('karamel-feeding')).toBeVisible()
})

test('a visitor opens and completes The Password Game from the homepage', async ({
  page,
}) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /small games, big nonsense/i,
    }),
  ).toBeVisible()

  await page.getByRole('link', { name: /play the password game/i }).click()

  await expect(page).toHaveURL('/the-password-game')
  await expect(
    page.getByRole('heading', { level: 1, name: 'The Password Game' }),
  ).toBeVisible()

  const password = page.getByRole('textbox', {
    name: /your playful password/i,
  })
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Rule 1' }),
  ).toBeVisible()

  await password.fill('Abccat0037!MayfishmeowpurrAupoppsst🐈a')

  await expect(page.getByRole('listitem')).toHaveCount(30)
  await expect(
    page.getByRole('heading', { name: /Karamel Has No Mercy/i }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: /password accepted/i }),
  ).toBeVisible()
  await expect(
    page.getByRole('img', { name: /Karamel.*password champion/i }),
  ).toBeVisible()
})

test('a visitor compares AWS and Google Cloud from the learning lab', async ({
  page,
}) => {
  await page.goto('/')

  await page
    .getByRole('link', { name: /explore Karamel’s Cloud Atlas/i })
    .click()
  await expect(page).toHaveURL('/cloud-cheatsheet')
  await expect(
    page.getByRole('heading', { level: 1, name: /Karamel’s Cloud Atlas/i }),
  ).toBeVisible()

  await page.getByRole('radio', { name: 'Google Cloud' }).click()
  await page
    .getByRole('navigation', { name: /cloud categories/i })
    .getByRole('link', { name: 'NoSQL databases' })
    .click()

  await expect(page).toHaveURL('/cloud-cheatsheet?category=nosql&provider=gcp')
  await expect(
    page.getByRole('heading', { level: 2, name: 'NoSQL databases' }),
  ).toBeVisible()
  await expect(page.getByText('Different models')).toBeVisible()
  await expect(page.getByText(/2 of 10 systems decoded/i)).toBeVisible()

  await page.reload()
  await expect(page.getByText(/2 of 10 systems decoded/i)).toBeVisible()

  const remainingCategories = [
    'Serverless',
    'Containers',
    'Object storage',
    'Relational databases',
    'Networking and delivery',
    'Messaging and events',
    'Identity and security',
    'Observability',
  ]

  for (const category of remainingCategories) {
    await page
      .getByRole('navigation', { name: /cloud categories/i })
      .getByRole('link', { name: category })
      .click()
  }

  await expect(page.getByText(/10 of 10 systems decoded/i)).toBeVisible()
  await expect(page.getByText(/cross-cloud cartographer status/i)).toBeVisible()

  await page.getByRole('button', { name: /reset progress/i }).click()
  await expect(page.getByText(/1 of 10 systems decoded/i)).toBeVisible()
})

test('the cloud atlas recovers from malformed stored progress', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'karamel.games.cloud-atlas.progress.v1',
      '{not valid JSON',
    )
  })
  await page.goto('/cloud-cheatsheet')

  await expect(page.getByText(/1 of 10 systems decoded/i)).toBeVisible()
  await page
    .getByRole('navigation', { name: /cloud categories/i })
    .getByRole('link', { name: 'Serverless' })
    .click()
  await expect(page.getByText(/2 of 10 systems decoded/i)).toBeVisible()
})

test.describe('cloud atlas on a narrow screen', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('keeps the architecture keyboard-operable without page overflow', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'karamel.games.cloud-atlas.progress.v1',
        JSON.stringify([
          'compute',
          'serverless',
          'containers',
          'object-storage',
        ]),
      )
    })
    await page.goto(
      '/cloud-cheatsheet?category=relational-databases&provider=aws',
    )

    await expect(page.getByText(/half the cloud map decoded/i)).toBeVisible()

    const architecture = page.getByRole('region', {
      name: /application architecture/i,
    })
    const storageNode = architecture.getByRole('link', {
      name: /open object storage/i,
    })
    await storageNode.focus()
    await page.keyboard.press('Enter')

    await expect(
      page.getByRole('heading', { level: 2, name: 'Object storage' }),
    ).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390)
  })
})

test.describe('localization', () => {
  test.use({ locale: 'tr-TR' })

  test('renders Turkish display characters with the bundled font', async ({
    page,
  }) => {
    await page.goto('/')

    const font = await page
      .getByRole('heading', {
        level: 1,
        name: /küçük oyunlar, büyük saçmalıklar/i,
      })
      .evaluate(async (heading) => {
        await document.fonts.ready

        return {
          family: getComputedStyle(heading).fontFamily,
          supportsTurkish: document.fonts.check(
            '900 64px "Karamel Display"',
            'ĞğİıŞşÇçÖöÜü',
          ),
        }
      })

    expect(font.family).toMatch(/^"Karamel Display"/)
    expect(font.supportsTurkish).toBe(true)
  })

  test('detects the browser language and persists a manual choice', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /küçük oyunlar, büyük saçmalıklar/i,
      }),
    ).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')

    await page.getByRole('combobox', { name: /dil/i }).selectOption('en')
    await page.reload()

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /small games, big nonsense/i,
      }),
    ).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('keeps the language selector chevron inset from the right edge', async ({
    page,
  }) => {
    await page.goto('/')

    const selector = page.getByRole('combobox', { name: /dil/i })
    const chevron = selector.locator('..').locator('svg')
    const [selectorBox, chevronBox] = await Promise.all([
      selector.boundingBox(),
      chevron.boundingBox(),
    ])

    expect(selectorBox).not.toBeNull()
    expect(chevronBox).not.toBeNull()

    const rightInset =
      selectorBox!.x + selectorBox!.width - (chevronBox!.x + chevronBox!.width)

    expect(rightInset).toBeGreaterThanOrEqual(12)
  })

  test('renders the cloud atlas in Turkish', async ({ page }) => {
    await page.goto('/cloud-cheatsheet?category=nosql&provider=gcp')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: /Karamel’in Bulut Atlası/i,
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'NoSQL veritabanları',
      }),
    ).toBeVisible()
    await expect(page.getByText('Farklı modeller')).toBeVisible()
  })
})
