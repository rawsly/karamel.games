import { test, expect } from '@playwright/test'
test('private deal, yes streak, personal history and timed rematch', async ({
  page,
  context,
}) => {
  const guest = await context.newPage()
  await page.goto('/who-am-i')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  const code = await page.locator('.who code').innerText()
  await guest.setViewportSize({ width: 320, height: 800 })
  await guest.goto('/who-am-i?room=' + code)
  await guest.getByLabel('Your name').fill('Bora')
  await guest.getByText('Join room').click()
  await expect(guest.getByLabel('Turn rules')).toBeDisabled()
  await expect(page.getByLabel('Turn rules')).toHaveValue('traditional')
  await page.getByRole('combobox', { name: 'Mode' }).selectOption('friends')
  await page.getByText('Start game').click()
  await page.getByLabel(/Write a secret/).fill('Panda')
  await page.getByText('Seal card').click()
  await guest.getByLabel(/Write a secret/).fill('Bear')
  await guest.getByText('Seal card').click()
  await expect(page.locator('.who-table')).toContainText('Panda')
  await expect(page.locator('.who')).not.toContainText('Bear')
  await page.getByLabel('Question or guess').fill('Animal?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await guest.getByRole('button', { name: 'Yes', exact: true }).click()
  await expect(page.locator('.who li')).toContainText('Animal?')
  for (const [p, v, card] of [
    [page, guest, 'Bear'],
    [guest, page, 'Panda'],
  ] as const) {
    await p.getByLabel('Question or guess').fill(card)
    await p.getByRole('button', { name: 'Guess', exact: true }).click()
    await v.getByRole('button', { name: 'Correct', exact: true }).click()
  }
  await expect(guest.getByText(/Cards revealed/)).toBeVisible()
  await page.getByRole('combobox', { name: 'Mode' }).selectOption('classic')
  await page.getByLabel('Turn rules').selectOption('timed')
  await page.getByLabel('Question and answer history').click()
  await expect(
    guest.getByLabel('Question and answer history'),
  ).not.toBeChecked()
  await page.getByText('Play again').click()
  await expect(guest.getByRole('timer')).toBeVisible()
  await page.getByLabel('Question or guess').fill('Blue?')
  await page.getByRole('button', { name: 'Ask', exact: true }).click()
  await guest.getByRole('button', { name: 'No', exact: true }).click()
  await expect(page.getByLabel('Question or guess')).toBeVisible()
  await expect(page.locator('.who')).not.toContainText('Blue?')
  expect(
    await guest.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
})

test('short pages anchor the footer and Turkish settings keep their own history row', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1080 })
  await page.goto('/who-am-i')
  await page.locator('#language-selector').selectOption('tr')
  await expect.soft(page.locator('footer')).toBeInViewport()
  expect
    .soft(
      await page
        .locator('footer')
        .evaluate((el) => el.getBoundingClientRect().bottom),
    )
    .toBe(1080)
  await page.getByLabel('Adın').fill('Ada')
  await page.getByText('Oda oluştur').click()
  const history = page.getByLabel('Soru ve cevap geçmişi')
  await expect(history).toBeVisible()
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 1080 })
    const settings = page.locator('.who-options')
    const last = await settings.locator('select').last().boundingBox()
    const box = await history.boundingBox()
    expect.soft(box!.y).toBeGreaterThan(last!.y + last!.height)
    expect
      .soft(Math.abs(box!.x - (await settings.boundingBox())!.x))
      .toBeLessThan(2)
    for (const select of await page.locator('select').all()) {
      await expect
        .soft(select)
        .toHaveCSS('appearance', 'base-select', { timeout: 150 })
      expect
        .soft(
          await select.evaluate((el) =>
            parseFloat(getComputedStyle(el).paddingRight),
          ),
        )
        .toBeGreaterThanOrEqual(38)
    }
    expect
      .soft(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width)
  }
})

test('themed option menu supports keyboard selection and dismissal', async ({
  page,
}) => {
  await page.goto('/who-am-i')
  const language = page.locator('#language-selector')
  await language.selectOption('en')
  await page.setViewportSize({ width: 320, height: 800 })
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  expect(
    await page
      .locator('header a')
      .first()
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1)
  await language.press('Space')
  await expect(page.locator('#language-selector:open')).toBeVisible({
    timeout: 1500,
  })
  await expect(language.locator('option:checked')).toHaveCSS(
    'background-color',
    'rgb(168, 235, 207)',
    { timeout: 1000 },
  )
  await page.keyboard.press('Escape')
  await expect(language).toHaveValue('en')
  await language.press('Space')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(language).toHaveValue('tr')
  await expect(language).toBeFocused()
  await page.emulateMedia({ forcedColors: 'active' })
  await expect(language).toHaveCSS('appearance', 'auto')
})
