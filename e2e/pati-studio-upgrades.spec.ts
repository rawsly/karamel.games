import { expect, test } from '@playwright/test'

test('keeps all Turkish setup steps usable on a narrow screen', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'tr'),
  )
  await page.goto('/pati-picasso')
  await page.getByLabel('Kedi adın').fill('Karamel')
  await page.getByLabel('Oyuncu sınırı').selectOption('4')
  await page
    .getByRole('button', { name: 'Sonraki: kelime dili', exact: true })
    .click()
  await page.getByLabel('Kelime dili', { exact: true }).selectOption('tr')
  await page
    .getByRole('button', { name: 'Sonraki: kelime teması', exact: true })
    .click()
  await page.getByRole('radio', { name: 'Marvel / DC', exact: true }).check()
  await expect(
    page.getByRole('radio', { name: 'Marvel / DC', exact: true }),
  ).toBeChecked()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await page.screenshot({
    path: testInfo.outputPath('mobile-theme-setup.png'),
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Geri', exact: true }).click()
  await expect(page.getByLabel('Kelime dili', { exact: true })).toHaveValue(
    'tr',
  )
})

test('plays original tones for rounds, guesses and correct answers, and persists mute', async ({
  browser,
}) => {
  const host = await browser.newContext(),
    guest = await browser.newContext()
  for (const context of [host, guest])
    await context.addInitScript(() => {
      localStorage.setItem('karamel.games.language', 'en')
      const meter = window as unknown as { patiNotes: number[] }
      meter.patiNotes = []
      // eslint-disable-next-line @typescript-eslint/unbound-method -- The wrapper preserves the native receiver with .call(this).
      const create = AudioContext.prototype.createOscillator
      AudioContext.prototype.createOscillator = function () {
        const oscillator = create.call(this)
        const start = oscillator.start.bind(oscillator)
        oscillator.start = function (when?: number) {
          meter.patiNotes.push(oscillator.frequency.value)
          start(when)
        }
        return oscillator
      }
    })
  const a = await host.newPage(),
    b = await guest.newPage()
  const count = () =>
    a.evaluate(
      () => (window as unknown as { patiNotes: number[] }).patiNotes.length,
    )
  try {
    await a.goto('/pati-picasso')
    await a.getByLabel('Your cat name').fill('Music cat')
    await a.getByLabel('Winning score').selectOption('100')
    await a
      .getByRole('button', { name: 'Next: word language', exact: true })
      .click()
    await a
      .getByRole('button', { name: 'Next: word theme', exact: true })
      .click()
    await a.getByRole('button', { name: 'Create a lobby', exact: true }).click()
    await expect(a.getByLabel('Invite link')).toBeVisible()
    await b.goto(await a.getByLabel('Invite link').inputValue())
    await b.getByLabel('Your cat name').fill('Guess cat')
    await b.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await a.getByRole('button', { name: 'Start game', exact: true }).click()
    await a
      .getByRole('group', { name: 'Choose your word', exact: true })
      .getByRole('button')
      .first()
      .click()
    await expect.poll(count).toBe(2)
    const word = await a.getByTestId('drawing-word').innerText()
    await b.getByLabel('Your guess').fill('not the secret word')
    await b.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect.poll(count).toBe(3)
    await a.getByRole('button', { name: 'Sound effects', exact: true }).click()
    await expect(
      a.getByRole('button', { name: 'Sound effects', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false')
    await b.waitForTimeout(510)
    await b.getByLabel('Your guess').fill(word)
    await b.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect(
      a.getByRole('heading', { name: 'Guess cat wins!', exact: true }),
    ).toBeVisible()
    expect(await count()).toBe(3)
    await expect
      .poll(() =>
        b.evaluate(
          () => (window as unknown as { patiNotes: number[] }).patiNotes,
        ),
      )
      .toEqual([440, 660, 280, 523, 659, 784])
    await a.reload()
    await expect(
      a.getByRole('button', { name: 'Sound effects', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false')
  } finally {
    await host.close()
    await guest.close()
  }
})

test('configures a public Turkish foods room, discovers it and enforces its two-player limit', async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext()
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const a = await context.newPage(),
    b = await context.newPage(),
    c = await context.newPage()
  try {
    await b.goto('/pati-picasso')
    await expect(
      b.getByRole('button', { name: 'Refresh studios', exact: true }),
    ).toBeVisible()
    await a.goto('/pati-picasso')
    await a.getByLabel('Your cat name').fill('Public chef')
    await a.getByLabel('Player limit').selectOption('2')
    await a.getByLabel('Public studio', { exact: true }).check()
    await a
      .getByRole('button', { name: 'Next: word language', exact: true })
      .click()
    await a.getByLabel('Word language', { exact: true }).selectOption('tr')
    await a
      .getByRole('button', { name: 'Next: word theme', exact: true })
      .click()
    await a.getByRole('radio', { name: 'Foods', exact: true }).check()
    await a.screenshot({
      path: testInfo.outputPath('theme-setup.png'),
      fullPage: true,
    })
    await a.getByRole('button', { name: 'Create a lobby', exact: true }).click()
    await expect(a.getByLabel('Invite link')).toBeVisible()
    const settings = a.getByRole('region', { name: 'Studio settings' })
    await expect(settings).toContainText('Public studio')
    await expect(settings).toContainText('Türkçe')
    await expect(settings).toContainText('Foods')
    await expect(settings).toContainText('Player limit2')
    await expect(settings).toContainText('Winning score1000')
    await b.bringToFront()
    await expect(
      b.getByRole('button', { name: 'Join Public chef', exact: true }),
    ).toBeVisible({ timeout: 20000 })
    await b.getByLabel('Filter by language').selectOption('en')
    await expect(b.getByText('No studios match these filters.')).toBeVisible()
    await b.getByLabel('Filter by language').selectOption('tr')
    await b.getByLabel('Filter by category').selectOption('animals')
    await expect(b.getByText('No studios match these filters.')).toBeVisible()
    await b.getByLabel('Filter by category').selectOption('foods')
    await b
      .getByRole('button', { name: 'Refresh studios', exact: true })
      .click()
    await expect(b.getByLabel('Filter by language')).toHaveValue('tr')
    await expect(b.getByLabel('Filter by category')).toHaveValue('foods')
    await expect(
      b.getByRole('button', { name: 'Join Public chef', exact: true }),
    ).toBeVisible()
    await b.setViewportSize({ width: 320, height: 800 })
    expect(
      await b.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    await b.screenshot({
      path: testInfo.outputPath('public-room-filters.png'),
      fullPage: true,
    })
    await b
      .getByRole('button', { name: 'Join Public chef', exact: true })
      .click()
    await b.getByLabel('Your cat name').fill('Guest chef')
    await b.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect(
      b.getByRole('region', { name: 'Studio settings' }),
    ).toContainText('Public studio')
    expect(
      await b.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    await b
      .getByRole('region', { name: 'Studio settings' })
      .screenshot({ path: testInfo.outputPath('studio-settings-mobile.png') })
    await expect(a.getByText('2/2', { exact: true })).toBeVisible()
    await c.goto(await a.getByLabel('Invite link').inputValue())
    await c.getByLabel('Your cat name').fill('Third chef')
    await c.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await expect(c.getByRole('alert')).toContainText('full')
    await a.getByRole('button', { name: 'Start game', exact: true }).click()
    const choices = a.getByRole('group', {
      name: 'Choose your word',
      exact: true,
    })
    await expect(choices.getByRole('button')).toHaveCount(3)
    await expect(
      b.getByRole('group', { name: 'Choose your word', exact: true }),
    ).not.toBeVisible()
    await choices.getByRole('button').first().click()
    await expect(settings).toBeVisible()
    await expect(a.getByText('Foods · Türkçe', { exact: true })).toBeVisible()
  } finally {
    await context.close()
  }
})

test('brush buttons and shortcuts preserve typing; new guesses keep the latest message visible', async ({
  browser,
}) => {
  test.setTimeout(60000)
  const host = await browser.newContext(),
    guest = await browser.newContext()
  for (const context of [host, guest])
    await context.addInitScript(() =>
      localStorage.setItem('karamel.games.language', 'en'),
    )
  const a = await host.newPage(),
    b = await guest.newPage()
  try {
    await a.goto('/pati-picasso')
    await a.getByLabel('Your cat name').fill('Artist')
    await a
      .getByRole('button', { name: 'Next: word language', exact: true })
      .click()
    await a
      .getByRole('button', { name: 'Next: word theme', exact: true })
      .click()
    await a.getByRole('button', { name: 'Create a lobby', exact: true }).click()
    await expect(a.getByLabel('Invite link')).toBeVisible()
    await b.goto(await a.getByLabel('Invite link').inputValue())
    await b.getByLabel('Your cat name').fill('Guesser')
    await b.getByRole('button', { name: 'Join lobby', exact: true }).click()
    await a.getByRole('button', { name: 'Start game', exact: true }).click()
    await a
      .getByRole('group', { name: 'Choose your word', exact: true })
      .getByRole('button')
      .first()
      .click()
    const large = a.getByRole('button', {
      name: 'Brush size 24px',
      exact: true,
    })
    await large.click()
    await expect(large).toHaveAttribute('aria-pressed', 'true')
    await a.getByLabel('Drawing board').focus()
    await a.keyboard.press('[')
    await expect(
      a.getByRole('button', { name: 'Brush size 16px', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await a.keyboard.press('2')
    await expect(
      a.getByRole('button', { name: 'Ink color 2', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await b.getByLabel('Your guess').fill('12[e')
    await expect(b.getByLabel('Your guess')).toHaveValue('12[e')
    // Many messages force scrolling; use accepted server-rate submissions.
    for (let i = 0; i < 42; i++) {
      await b
        .getByLabel('Your guess')
        .fill(`a very long incorrect guess number ${i}`)
      await b.getByRole('button', { name: 'Guess', exact: true }).click()
      await expect(
        a
          .getByRole('log')
          .getByText(`a very long incorrect guess number ${i}`, {
            exact: true,
          }),
      ).toBeVisible()
      await b.waitForTimeout(510)
    }
    const log = a.getByRole('log')
    await log.evaluate((node) => (node.scrollTop = 0))
    await b.getByLabel('Your guess').fill('the newest guess')
    await b.getByRole('button', { name: 'Guess', exact: true }).click()
    await expect
      .poll(() =>
        log.evaluate(
          (node) => node.scrollHeight - node.clientHeight - node.scrollTop,
        ),
      )
      .toBeLessThan(2)
    await expect(
      log.getByText('the newest guess', { exact: true }),
    ).toBeVisible()
    await a.getByRole('button', { name: 'Sound effects', exact: true }).click()
    await expect(
      a.getByRole('button', { name: 'Sound effects', exact: true }),
    ).toHaveAttribute('aria-pressed', 'false')
  } finally {
    await host.close()
    await guest.close()
  }
})
