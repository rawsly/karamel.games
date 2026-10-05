import { expect, test } from '@playwright/test'

test('invite friends, synchronize drawing, guess, win and rematch', async ({
  browser,
}, testInfo) => {
  const host = await browser.newContext(),
    guest = await browser.newContext()
  for (const c of [host, guest])
    await c.addInitScript(() =>
      localStorage.setItem('karamel.games.language', 'en'),
    )
  const a = await host.newPage(),
    b = await guest.newPage()
  try {
    await a.goto('/pati-picasso')
    await a.getByLabel('Your cat name').fill('Mittens')
    await a.getByLabel('Winning score').selectOption('100')
    await a.getByRole('button', { name: 'Create a lobby', exact: true }).click()
    await expect(a.getByLabel('Invite link')).toBeVisible()
    await b.goto(await a.getByLabel('Invite link').inputValue())
    await b.getByLabel('Your cat name').fill('Whiskers')
    await b.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect(
      a.getByRole('button', { name: 'Start game', exact: true }),
    ).toBeEnabled()
    await a.getByRole('button', { name: 'Start game', exact: true }).click()
    const word = await a.getByTestId('drawing-word').innerText()
    await expect(b.getByTestId('drawing-word')).not.toHaveText(word)
    const canvas = a.getByLabel('Drawing board'),
      box = await canvas.boundingBox()
    if (!box) throw Error('canvas')
    await a.mouse.move(box.x + 40, box.y + 40)
    await a.mouse.down()
    await a.mouse.move(box.x + 160, box.y + 120, { steps: 10 })
    await a.mouse.up()
    await expect
      .poll(() =>
        b.getByLabel('Drawing board').evaluate((node) => {
          const ctx = (node as HTMLCanvasElement).getContext('2d')!
          return [...ctx.getImageData(0, 0, 900, 600).data].some(
            (value, i) => i % 4 === 3 && value > 0,
          )
        }),
      )
      .toBe(true)
    await a.screenshot({
      path: testInfo.outputPath('desktop-studio.png'),
      fullPage: true,
    })
    await b.setViewportSize({ width: 390, height: 844 })
    await b.screenshot({
      path: testInfo.outputPath('mobile-studio.png'),
      fullPage: true,
    })
    expect(
      await b.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390)
    await b.getByLabel('Your guess').fill(word)
    await b.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect(
      a.getByRole('heading', { name: 'Whiskers wins!' }),
    ).toBeVisible()
    await expect(
      b.getByRole('heading', { name: 'Whiskers wins!' }),
    ).toBeVisible()
    await a.getByRole('button', { name: 'Play again', exact: true }).click()
    await expect(a.getByText('Round 1', { exact: true })).toBeVisible()
    await expect(
      a.getByRole('heading', { name: 'Whiskers wins!' }),
    ).not.toBeVisible()
  } finally {
    await host.close()
    await guest.close()
  }
})

test('rotates the drawer, accepts touch ink and returns to lobby on departure', async ({
  browser,
}) => {
  const host = await browser.newContext(),
    guest = await browser.newContext({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    })
  for (const context of [host, guest])
    await context.addInitScript(() =>
      localStorage.setItem('karamel.games.language', 'en'),
    )
  const a = await host.newPage(),
    b = await guest.newPage()
  try {
    await a.goto('/pati-picasso')
    await a.getByLabel('Your cat name').fill('Host cat')
    await a.getByRole('button', { name: 'Create a lobby', exact: true }).click()
    await expect(a.getByLabel('Invite link')).toBeVisible()
    await b.goto(await a.getByLabel('Invite link').inputValue())
    await b.getByLabel('Your cat name').fill('Touch cat')
    await b.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect(
      a.getByRole('button', { name: 'Start game', exact: true }),
    ).toBeEnabled()
    await a.getByRole('button', { name: 'Start game', exact: true }).click()
    const word = await a.getByTestId('drawing-word').innerText()
    await b.getByLabel('Your guess').fill(word)
    await b.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect(
      b.getByText('Your word. Keep it secret!', { exact: true }),
    ).toBeVisible({ timeout: 10000 })
    await b.getByLabel('Drawing board').scrollIntoViewIfNeeded()
    const box = await b.getByLabel('Drawing board').boundingBox()
    if (!box) throw Error('canvas')
    await b.touchscreen.tap(box.x + 60, box.y + 60)
    await expect
      .poll(() =>
        a
          .getByLabel('Drawing board')
          .evaluate((node) =>
            [
              ...(node as HTMLCanvasElement)
                .getContext('2d')!
                .getImageData(0, 0, 900, 600).data,
            ].some((v, i) => i % 4 === 3 && v > 0),
          ),
      )
      .toBe(true)
    await b.getByRole('button', { name: 'Leave lobby', exact: true }).click()
    await expect(
      a.getByRole('button', { name: 'Start game', exact: true }),
    ).toBeVisible()
    await expect(
      a.getByRole('button', { name: 'Start game', exact: true }),
    ).toBeDisabled()
  } finally {
    await host.close()
    await guest.close()
  }
})

test('mobile lobby, Turkish copy and expired invite recovery', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'tr'),
  )
  await page.goto('/pati-picasso')
  await expect(
    page.getByRole('heading', { name: 'Pati Picasso', exact: true }),
  ).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('mobile-entry.png'),
    fullPage: true,
  })
  await page.goto('/pati-picasso?room=' + 'a'.repeat(32))
  await page.getByLabel('Kedi adın').fill('Karamel')
  await page.getByRole('button', { name: 'Lobiye katıl', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('bulunamadı')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390)
})
