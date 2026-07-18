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
})
