/// <reference lib="dom" />

import { expect, test } from '@playwright/test'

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
