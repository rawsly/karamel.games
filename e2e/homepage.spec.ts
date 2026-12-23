/// <reference lib="dom" />
import { expect, test } from '@playwright/test'
import { newYearTheme } from '../src/ui/newYear.ts'

test('feature illustrations have equal heights and align with the left edge of their text', async ({
  page,
}) => {
  await page.goto('/')
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 900 })
    const art = page.locator('.home-feature-art')
    await expect(art).toHaveCount(newYearTheme ? 8 : 9)
    for (const illustration of await art.all()) {
      await expect(illustration).toHaveCSS('height', '200px')
      await expect(illustration).toHaveCSS('margin-left', '0px')
      const positions = await illustration.evaluate((element) => ({
        art: element.getBoundingClientRect().left,
        text: element.parentElement!.firstElementChild!.getBoundingClientRect()
          .left,
      }))
      expect(positions.art).toBeCloseTo(positions.text, 0)
    }
  }
  const winter = page.locator('a[href="/tombala"] svg')
  await expect(winter).toHaveAttribute('aria-hidden', 'true')
  await expect(winter).toHaveAttribute('focusable', 'false')
  await expect(winter.locator('text')).toContainText(['24', '90', '7'])
  const drawing = page.getByTestId('pati-picasso-card-illustration')
  await expect(drawing).toHaveAttribute('aria-hidden', 'true')
  await expect(drawing).toHaveAttribute('focusable', 'false')
  await expect(drawing.locator('[data-drawing-tool]')).toHaveCount(3)
})

test('homepage masonry keeps every experience reachable across sizes and languages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  await page.getByRole('combobox').selectOption('en')
  const cards = page.locator('.home-feature-grid a')
  await expect(cards).toHaveCount(newYearTheme ? 8 : 9)
  const routes = [
    '/hangman?mode=online',
    '/enigma',
    '/record-player',
    '/world-radio',
    '/pati-picasso',
    '/sudoku',
    '/the-password-game',
    '/who-am-i',
    ...(newYearTheme ? [] : ['/tombala']),
  ]
  for (let index = 0; index < routes.length; index++) {
    await expect(cards.nth(index)).toHaveAttribute('href', routes[index])
  }
  await expect
    .poll(async () => {
      const boxes = await cards.evaluateAll((elements) =>
        elements.map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect()
          return { x, y, width, height }
        }),
      )
      return (
        boxes[0].x !== boxes[1].x &&
        boxes[0].height !== boxes[1].height &&
        boxes.every((box, index) =>
          boxes.every(
            (other, otherIndex) =>
              index === otherIndex ||
              box.x + box.width <= other.x ||
              other.x + other.width <= box.x ||
              box.y + box.height <= other.y ||
              other.y + other.height <= box.y,
          ),
        )
      )
    })
    .toBe(true)
  await page.screenshot({
    path: 'test-results/homepage-masonry-desktop.png',
    fullPage: true,
  })
  await cards.first().focus()
  await expect(cards.first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(cards.nth(1)).toBeFocused()
  await page.getByRole('combobox').selectOption('tr')
  await expect(cards.nth(1)).toContainText('Odaya gir')
  await page.setViewportSize({ width: 320, height: 740 })
  await expect
    .poll(
      async () =>
        (await cards.nth(0).boundingBox())?.x ===
        (await cards.nth(1).boundingBox())?.x,
    )
    .toBe(true)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page.screenshot({
    path: 'test-results/homepage-masonry-mobile.png',
    fullPage: true,
  })
  await cards.first().click()
  await expect(page).toHaveURL(/\/hangman\?mode=online$/)
})

test('homepage cards animate on hover and focus and respect reduced motion', async ({
  page,
}) => {
  await page.goto('/')
  const card = page.locator('.home-feature-grid a').first()
  await card.hover()
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe('none')
  await page.mouse.move(0, 0)
  await card.focus()
  await expect
    .poll(() => card.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe('none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveCSS('transform', 'none')
  await expect(card.locator('svg')).toHaveCSS('transform', 'none')
})

test('seasonal spotlight leads to the table on mobile and desktop', async ({
  page,
}) => {
  test.skip(!newYearTheme, 'Seasonal theme is off')
  for (const [width, lang] of [
    [1280, 'en'],
    [320, 'tr'],
  ] as const) {
    await page.setViewportSize({ width, height: 740 })
    await page.goto('/')
    await page.locator('#language-selector').selectOption(lang)
    const feature = page.locator('main a[href="/tombala"]')
    await expect(feature).toHaveCount(1)
    await expect(page.locator('main a').first()).toHaveAttribute(
      'href',
      '/tombala',
    )
    await expect(
      feature.getByText(lang === 'tr' ? 'Tombala oyna' : 'Play Bingo', {
        exact: false,
      }),
    ).toBeInViewport()
    await expect(page.locator('header .winter-lights')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    await feature.click()
    await expect(page).toHaveURL(/\/tombala$/)
    await expect(page.locator('header .winter-lights')).toBeVisible()
  }
})

test('snow drifts behind the content and respects reduced motion', async ({
  page,
}) => {
  test.skip(!newYearTheme, 'Seasonal theme is off')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const layer = page.locator('.new-year')
  const position = () =>
    layer.evaluate((el) => getComputedStyle(el, '::before').transform)
  await expect.poll(position).not.toBe('none')
  const before = await position()
  await expect.poll(position).not.toBe(before)
  expect(
    await layer.evaluate(
      (el) => getComputedStyle(el, '::before').pointerEvents,
    ),
  ).toBe('none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const selector of ['.new-year', '.winter-spotlight']) {
    await expect
      .poll(() =>
        page
          .locator(selector)
          .evaluate((el) => getComputedStyle(el, '::before').animationName),
      )
      .toBe('none')
  }
})
