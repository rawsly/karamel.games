import { chooseTickets } from './tombalaHelpers.ts'
import { test, expect } from '@playwright/test'
test('friends share a room, choose tickets and see the same draw', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Play Bingo/ }).click()
  await expect(page.getByText(/Start with 300 Karamelira/)).toBeVisible()
  await page.getByLabel('Your name').fill('Ada')
  await page.getByRole('button', { name: 'Create room' }).click()
  const guest = await context.newPage()
  await guest.setViewportSize({ width: 375, height: 800 })
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.locator('#language-selector').selectOption('tr')
  await expect(guest.getByText(/300 Karamelira ile başla/)).toBeVisible()
  await guest.getByLabel('Adın').fill('Bob')
  await guest.getByRole('button', { name: 'Katıl' }).click()
  await page.getByText('Start match').click()
  await expect(page.getByText(/90 Karamelira reserved/)).toBeVisible()
  await page.getByText('3 cards · 40 Karamelira').click()
  await chooseTickets(page, 3)
  await guest.getByText('1 kart · 10 Karamelira').click()
  await chooseTickets(guest, 1)
  await expect(page.locator('.tb-ticket')).toHaveCount(3)
  await expect(guest.locator('.tb-ticket')).toHaveCount(1)
  await expect(guest.getByText('Kasa 🪙 50 Karamelira')).toBeVisible()
  await expect(page.getByText('Balance 🪙 260 Karamelira')).toBeVisible()
  await expect(guest.getByText('Bakiye 🪙 290 Karamelira')).toBeVisible()
  await expect(page.locator('.tb-back')).toHaveCount(1)
  await expect(guest.locator('.tb-back')).toHaveCount(3)
  await expect(guest.locator('.tb-back')).toHaveText(['', '', ''])
  await expect(guest.getByRole('button', { name: 'Sayı çek' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Player cards' }).click()
  const panel = page.getByRole('dialog', { name: 'Player cards' })
  await expect(panel).toContainText('Bob')
  await expect(panel).toContainText('290 Karamelira')
  await expect(guest.locator('.tb-seat')).toContainText('260')
  await expect(panel.locator('.tb-watch-card')).toHaveCount(1)
  expect(await panel.locator('.tb-watch-number').allTextContents()).toEqual(
    await guest.locator('.tb-ticket .number').allTextContents(),
  )
  await guest.getByRole('button', { name: 'Oyuncu kartları' }).click()
  const mobile = guest.getByRole('dialog', { name: 'Oyuncu kartları' })
  await expect(mobile.locator('.tb-watch-card')).toHaveCount(3)
  expect(await mobile.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  )
  await guest.keyboard.press('Escape')
  await expect(mobile).toBeHidden()
  await page.getByRole('button', { name: 'Draw number' }).click()
  await expect(page.locator('.tb-balls b')).toHaveText(/^\d+$/)
  await expect(guest.locator('.tb-balls')).toContainText(
    await page.locator('.tb-balls b').innerText(),
  )
  expect(
    await guest.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
})

for (const width of [1440, 430]) {
  test(
    'footer follows content and fills short pages at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 932 })
      await page.goto('/tombala')
      await expect(page.getByLabel('Your name')).toBeVisible()
      await page.getByLabel('Your name').fill('Ada')
      await page.getByRole('button', { name: 'Create room' }).click()
      await expect(page.getByLabel('Invite link')).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const footer = page.getByRole('contentinfo')
      await expect
        .poll(() =>
          footer.evaluate((el) =>
            Math.round(el.getBoundingClientRect().bottom),
          ),
        )
        .toBe(932)
      await page.setViewportSize({ width, height: 400 })
      const top = await footer.evaluate((el) => el.getBoundingClientRect().top)
      expect(top).toBeGreaterThan(400)
      expect(top).toBeGreaterThanOrEqual(
        await page
          .getByRole('main')
          .evaluate((el) => el.getBoundingClientRect().bottom),
      )
      await footer.scrollIntoViewIfNeeded()
      await expect(footer).toBeInViewport({ ratio: 1 })
    },
  )
}

test('solo host adds and removes bots in Turkish and plays on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/tombala')
  await page.locator('#language-selector').selectOption('tr')
  await page.getByLabel('Adın').fill('Ada')
  await page.getByRole('button', { name: 'Oda kur' }).click()
  const start = page.getByRole('button', { name: 'Başlat' })
  const add = page.getByRole('button', { name: 'Bot ekle' })
  await expect(start).toBeDisabled()
  await add.click()
  await page.getByRole('button', { name: /Bot · Fındık.*kaldır/ }).click()
  await expect(start).toBeDisabled()
  await add.click()
  await start.click()
  await expect(add).toHaveCount(0)
  await page.getByText('2 kart · 25 Karamelira').click()
  await chooseTickets(page, 2)
  await expect(page.locator('.tb-title')).toContainText('Tur 1 / 10')
  await page.getByLabel('1. kartın adı').fill('Şansım')
  await page.getByLabel('1. kartın adı').press('Enter')
  await expect(page.locator('.tb-handle').first()).not.toContainText('Taşı')
  await expect(page.locator('.tb-seat')).toHaveCount(1)
  await page.getByRole('button', { name: 'Oyuncu kartları' }).click()
  await expect(page.getByRole('dialog')).toContainText('Bot · Fındık')
  await page.getByRole('button', { name: 'Paneli kapat' }).click()
  await page.getByRole('button', { name: 'Sayı çek' }).click()
  await expect(page.locator('.tb-balls b')).toHaveText(/^\d+$/)
  await expect(page.getByText('Bakiye 🪙 275 Karamelira')).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
})

test('mixed rooms synchronize bots and keep controls with the host', async ({
  page,
  context,
}) => {
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByRole('button', { name: 'Create room' }).click()
  const add = page.getByRole('button', { name: 'Add bot' })
  await add.click()
  const guest = await context.newPage()
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.getByLabel('Your name').fill('Bob')
  await guest.getByRole('button', { name: 'Join room' }).click()
  await expect(guest.getByText('Bot · Fındık', { exact: true })).toBeVisible()
  await expect(
    guest.getByRole('button', { name: /Add bot|Remove/ }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Remove Bot · Fındık' }).click()
  await expect(guest.getByText('Bot · Fındık')).toHaveCount(0)
  await add.click()
  await page.getByText('Start match').click()
  await page.getByText('1 card · 10 Karamelira').click()
  await chooseTickets(page, 1)
  await guest.getByText('2 cards · 25 Karamelira').click()
  await chooseTickets(guest, 2)
  await expect(page.locator('.tb-seat')).toHaveCount(2)
  await expect(page.locator('.tb-balls b')).toHaveText('…')
  const draw = page.getByRole('button', { name: 'Draw number' })
  await draw.click()
  await expect(draw).toBeDisabled()
  await expect(page.locator('.tb-balls b')).toHaveText(/^\d+$/)
  await expect(guest.locator('.tb-balls')).toContainText(
    await page.locator('.tb-balls b').innerText(),
  )
  const botCards = await page
    .locator('.tb-seat')
    .filter({ hasText: 'Bot · Fındık' })
    .locator('.tb-back')
    .count()
  expect([1, 2, 3]).toContain(botCards)
  const pot = page.getByText(
    'Pot 🪙 ' + (35 + [0, 10, 25, 40][botCards]) + ' Karamelira',
  )
  await expect(pot).toBeVisible()
  await expect(guest.getByText(await pot.innerText())).toBeVisible()
  await guest.keyboard.press('d')
  await expect(guest.locator('.tb-current span')).toHaveCount(0)
  const first = await guest.locator('.tb-balls b').innerText()
  await page.close()
  const next = guest.getByRole('button', { name: 'Draw number' })
  await expect(next).toBeEnabled()

  await expect(guest.locator('.tb-balls b')).toHaveText(first)
  await guest.keyboard.press('d')
  await expect(guest.locator('.tb-balls b')).not.toHaveText(first)
  await expect(guest.locator('.tb-balls b')).toHaveText(/^\d+$/)
})

test('manual marks, advisory countdown and independent ticket movement', async ({
  page,
}) => {
  test.setTimeout(160000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  await page.getByText('Add bot').click()
  await page.getByText('Start match').click()
  await page.getByText('3 cards · 40 Karamelira').click()
  await chooseTickets(page, 3)
  const draw = page.getByRole('button', { name: 'Draw number' })
  const cards = page.locator('.tb-ticket')
  await expect(cards).toHaveCount(3)
  expect(
    await page.locator('.tb-felt').evaluate((el) => el.clientWidth),
  ).toBeGreaterThan(1200)
  await page.setViewportSize({ width: 1024, height: 720 })
  expect(
    await page
      .locator('.tb-tools')
      .evaluate((el) => el.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(720)
  await page.setViewportSize({ width: 1440, height: 900 })
  const before = await cards.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect().y),
  )
  for (let i = 0; i < 3; i++) {
    const h = cards.nth(i).locator('.tb-handle')
    const box = (await h.boundingBox())!
    await page.mouse.move(box.x + 20, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + 20, box.y + 40 + i * 10)
    await page.mouse.up()
  }
  const after = await cards.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect().y),
  )
  expect(after.map((y, i) => Math.round(y - before[i]))).toEqual([30, 40, 50])
  await expect(page.locator('.tb-felt h1')).toHaveText('Tombala')
  await expect(page.locator('.tb-felt')).toContainText('Round 1 / 10')
  await expect(cards.first().locator('.tb-handle')).not.toContainText('Move')
  const input = page.getByRole('textbox', { name: 'Card 1 name' })
  await input.fill('Lucky')
  await input.pressSequentially('mldr')
  await expect(input).toHaveValue('Luckymldr')
  await expect(page.locator('.tb-current b')).toHaveText('…')
  await expect(cards.first()).toHaveCSS('transform', /matrix/)
  await input.press('Enter')
  await page.keyboard.press('r')
  await expect(cards.first()).toHaveCSS('transform', 'none')
  await expect(input).toHaveValue('Luckymldr')
  await expect(cards.locator('s')).toHaveCount(0)
  for (let i = 0; i < 90; i++) {
    const prior = await page.locator('.tb-balls b').innerText()
    await draw.click()
    await expect(page.locator('.tb-balls b')).not.toHaveText(prior)
    await expect(page.locator('.tb-balls b')).toHaveText(/^\d+$/)
    const n = await page.locator('.tb-balls b').innerText()
    const hits = cards.getByRole('button', { name: n, exact: true })
    if (await hits.count()) {
      for (let j = 0; j < 2; j++) {
        const current = page.locator('.tb-current b')
        const priorBall = await current.innerText()
        await draw.click()
        await expect(current).not.toHaveText(priorBall)
        await expect(current).toHaveText(/^\d+$/)
      }
      await expect(page.locator('.tb-current span')).toHaveCount(2)
      await expect(page.locator('.tb-current span').last()).toHaveText(n)
      await expect(cards).toHaveCount(3)
      await expect(page.getByText(/5 seconds have passed/)).toBeVisible({
        timeout: 7500,
      })
      await expect(cards.locator('s')).toHaveCount(0)
      await page.evaluate(() =>
        document.addEventListener('animationstart', (event) => {
          if (event.animationName === 'tb-chip')
            document.documentElement.dataset.chip = 'landed'
        }),
      )
      await hits.first().click()
      await expect(page.locator('html')).toHaveAttribute('data-chip', 'landed')
      await expect(cards.locator('s')).toHaveCount(1)
      break
    }
  }
  await expect(cards.locator('s')).toHaveCount(1)
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(cards.nth(2).locator('.tb-handle')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  )
})

test('full table keeps seven hidden hands and touch handles on a phone', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  })
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  for (let i = 0; i < 7; i++) await page.getByText('Add bot').click()
  await page.getByText('Start match').click()
  await page.getByText('3 cards · 40 Karamelira').click()
  await chooseTickets(page, 3)
  await expect(page.locator('.tb-seat .tb-hand')).toHaveCount(7)
  await expect(page.locator('.tb-seat .number')).toHaveCount(0)
  const handle = page.locator('.tb-handle').nth(1)
  await handle.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const box = (await handle.boundingBox())!
  const client = await page.context().newCDPSession(page)
  const x = box.x + 45,
    y = box.y + 20
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y }],
  })
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x, y: y + 20 }],
  })
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect
    .poll(async () => Math.round((await handle.boundingBox())!.y - box.y))
    .toBe(20)
  await expect(page.locator('.tb-ticket s')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  )
  await page.close()
})

test('missed tickets tear away and a new deal restores fresh cards', async ({
  page,
  context,
}) => {
  test.setTimeout(160000)
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  const guest = await context.newPage()
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.getByLabel('Your name').fill('Bob')
  await guest.getByText('Join room').click()
  await page.getByText('Start match').click()
  await page.getByText('1 card · 10 Karamelira').click()
  await chooseTickets(page, 1)
  await guest.getByText('1 card · 10 Karamelira').click()
  await chooseTickets(guest, 1)
  await page.getByRole('textbox', { name: 'Card 1 name' }).fill('Private star')
  await expect(guest.getByText('Private star')).toHaveCount(0)
  await page.getByRole('textbox', { name: 'Card 1 name' }).press('Enter')
  await page.evaluate(() =>
    document.addEventListener('animationstart', (event) => {
      if (event.animationName === 'tb-tear-left')
        document.documentElement.dataset.torn = 'yes'
    }),
  )
  const draw = page.getByRole('button', { name: 'Draw number' })
  await expect(draw).toBeVisible()
  for (let i = 0; i < 90 && (await draw.isVisible()); i++) {
    const n = await page.locator('.tb-current b').innerText()
    await page.keyboard.press('d')
    await expect
      .poll(
        async () =>
          !(await draw.isVisible()) ||
          ((await draw.isEnabled()) &&
            (await page.locator('.tb-current b').innerText()) !== n),
      )
      .toBe(true)
  }
  await expect(page.locator('html')).toHaveAttribute('data-torn', 'yes')
  await expect(page.locator('.tb-ticket')).toHaveCount(0)
  await expect(
    page.getByText('No winner. Card purchases refunded.'),
  ).toBeVisible()
  await page.getByText('1 card · 10 Karamelira').click({ timeout: 12000 })
  await chooseTickets(page, 1)
  await expect(page.getByRole('textbox', { name: 'Card 1 name' })).toHaveValue(
    '',
  )
  await expect(page.locator('.tb-ticket .number')).toHaveCount(15)
})
test('private reactions reach only their target and cool down across the match start', async ({
  page,
  context,
}) => {
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  const url = await page.getByLabel('Invite link').inputValue()
  const bob = await context.newPage(),
    cem = await context.newPage()
  for (const [guest, name] of [
    [bob, 'Bob'],
    [cem, 'Cem'],
  ] as const) {
    await guest.goto(url)
    await guest.getByLabel('Your name').fill(name)
    await guest.getByText('Join room').click()
  }
  await page.getByRole('button', { name: 'Send reaction' }).click()
  await page.getByLabel('Recipient').selectOption({ label: 'Bob' })
  await page.getByText('👏', { exact: true }).click()
  await expect(bob.locator('.tb-notice')).toContainText('Ada')
  await expect(cem.getByText(/👏/)).toHaveCount(0)
  await page.getByText('Start match').click()
  await expect(page.locator('.tb-react-toggle')).toBeDisabled()
  await expect(page.locator('.tb-react-toggle')).toBeEnabled({ timeout: 7000 })
  await page.locator('.tb-react-toggle').click()
  await page.getByLabel('Recipient').selectOption({ label: 'Cem' })
  await page.getByText('👏', { exact: true }).click()
  await expect(cem.locator('.tb-notice')).toContainText('Ada')
})

test('simultaneous picks conflict on the server and selected faces match the deal', async ({
  page,
  context,
}) => {
  const guest = await context.newPage()
  for (const client of [page, guest])
    await client.addInitScript(() => {
      let hold = true
      window.WebSocket = class extends WebSocket {
        override send(data: Parameters<WebSocket['send']>[0]) {
          if (
            hold &&
            typeof data === 'string' &&
            data.includes('"type":"pick"')
          ) {
            hold = false
            window.addEventListener('submit-pick', () => super.send(data), {
              once: true,
            })
          } else super.send(data)
        }
      }
    })
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.getByLabel('Your name').fill('Bob')
  await guest.getByText('Join room').click()
  await page.getByText('Start match').click()
  for (const client of [page, guest]) {
    await client.getByText('1 card · 10 Karamelira').click()
    await client.locator('.tb-option').first().click()
  }
  const faces = await page
    .locator('.tb-option')
    .first()
    .locator('.tb-face')
    .innerText()
  await page.evaluate(() => window.dispatchEvent(new Event('submit-pick')))
  await expect(guest.locator('.tb-option').first()).toBeDisabled()
  await guest.evaluate(() => window.dispatchEvent(new Event('submit-pick')))
  await expect(guest.getByRole('alert')).toContainText('unavailable')
  await expect(page.locator('.tb-ticket .number')).toHaveCount(15)
  expect(
    (await page.locator('.tb-ticket .number').allTextContents()).join(' '),
  ).toBe(faces.trim().split(/\s+/).join(' '))
  await guest.locator('.tb-option').nth(1).click()
  await expect(page.getByText('Pot 🪙 20 Karamelira')).toBeVisible()
  await expect(guest.getByText('Balance 🪙 290 Karamelira')).toBeVisible()
})

test('20 seconds defaults incomplete and untouched choices to one each', async ({
  page,
  context,
}) => {
  test.setTimeout(35000)
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  const guest = await context.newPage()
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.getByLabel('Your name').fill('Bob')
  await guest.getByText('Join room').click()
  await page.getByText('Start match').click()
  await page.getByText('3 cards · 40 Karamelira').click()
  await page.locator('.tb-option').first().click()
  await expect(page.locator('.tb-option[aria-pressed=true]')).toHaveCount(1)
  await expect(page.getByText('Draw number')).toBeVisible({ timeout: 23000 })
  for (const client of [page, guest]) {
    await expect(client.locator('.tb-ticket')).toHaveCount(1)
    await expect(client.getByText('Balance 🪙 290 Karamelira')).toBeVisible()
  }
})
test('game effects are local and the reveal is synchronized even when muted', async ({
  page,
  context,
}) => {
  const guest = await context.newPage()
  for (const client of [page, guest])
    await client.addInitScript(() => {
      // eslint-disable-next-line @typescript-eslint/unbound-method -- forwarded with the original receiver via apply below
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        const buffer = this.buffer
        if (
          buffer &&
          buffer.getChannelData(0).some((n) => Math.abs(n) > 0.001)
        ) {
          const type = buffer.duration > 0.5 ? 'bag' : 'tap'
          document.documentElement.dataset[type] = String(
            Number(document.documentElement.dataset[type] ?? 0) + 1,
          )
        }
        start.apply(this, args)
      }
    })
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.getByLabel('Your name').fill('Bob')
  await guest.getByText('Join room').click()
  await guest.getByText('Game settings').click()
  await guest.getByLabel('Game sounds').uncheck()
  await guest.keyboard.press('Escape')
  await page.getByText('Start match').click()
  for (const client of [page, guest]) {
    await client.getByText('2 cards · 25 Karamelira').click()
    await chooseTickets(client, 2)
  }
  await page.getByText('Draw number').click()
  for (const client of [page, guest]) {
    await expect(client.getByText('Mixing the bag…')).toBeVisible()
    await expect(client.locator('.tb-current b')).toHaveText('…')
  }
  await expect(page.locator('html')).toHaveAttribute('data-bag', '1')
  await expect(guest.locator('html')).not.toHaveAttribute('data-bag', '1')
  await expect(page.locator('.tb-current b')).toHaveText(/^\d+$/)
  await expect(guest.locator('.tb-current b')).toHaveText(
    await page.locator('.tb-current b').innerText(),
  )
  await page.locator('.tb-ticket .number').first().click()
  await guest.locator('.tb-ticket .number').first().click()
  await expect(page.locator('html')).toHaveAttribute('data-tap', '1')
  await expect(guest.locator('html')).not.toHaveAttribute('data-tap', '1')
  await guest.getByText('Game settings').click()
  await guest.getByLabel('Game sounds').check()
  await guest.keyboard.press('Escape')
  await page.getByText('Draw number').click()
  await expect(guest.locator('html')).toHaveAttribute('data-bag', '1')
})

test('nine ticket colors follow the chosen cards into play', async ({
  page,
  context,
}) => {
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  const guest = await context.newPage()
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.getByLabel('Your name').fill('Bob')
  await guest.getByText('Join room').click()
  await page.getByText('Start match').click()
  await page.getByText('3 cards · 40 Karamelira').click()
  const options = page.locator('.tb-option')
  await expect(options).toHaveCount(9)
  const colors = await options.evaluateAll((nodes) =>
    nodes.map((n) => getComputedStyle(n).backgroundColor),
  )
  expect(new Set(colors).size).toBe(9)
  const order = [6, 3, 8]
  for (const i of order) await options.nth(i).click()
  await guest.getByText('1 card · 10 Karamelira').click()
  await chooseTickets(guest, 1)
  await expect(page.locator('.tb-ticket')).toHaveCount(3)
  expect(
    await page
      .locator('.tb-ticket')
      .evaluateAll((nodes) =>
        nodes.map((n) => getComputedStyle(n).backgroundColor),
      ),
  ).toEqual(order.map((i) => colors[i]))
})

test('host rules and room text chat work independently of voice', async ({
  page,
  context,
}) => {
  const create = async (p: typeof page, name: string) => {
    await p.goto('/tombala')
    await p.getByLabel('Your name').fill(name)
    if (name === 'Ada') {
      await p.getByText('Game settings').click()
      await expect(
        p.getByRole('dialog', { name: 'Game settings' }),
      ).toBeVisible()
      for (const name of [
        'Rotate caller each round',
        'Automatic card selection',
        'Automatic marking',
      ]) {
        await page.getByLabel(name).click()
        await expect(page.getByLabel(name)).toBeChecked()
      }
      await p.keyboard.press('Escape')
    }
    await p.getByText('Create room').click()
    await p.getByText('Room chat').click()
  }
  await create(page, 'Ada')
  const other = await context.newPage()
  await create(other, 'Other')
  const guest = await context.newPage()
  await guest.setViewportSize({ width: 375, height: 800 })
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.locator('#language-selector').selectOption('tr')
  await guest.getByLabel('Adın').fill('Bob')
  await guest.getByText('Katıl', { exact: true }).click()
  await guest.getByText('Oda sohbeti').click()
  await guest.getByText('Oyun ayarları').click()
  await expect(guest.getByLabel('Otomatik işaretleme')).toBeChecked()
  await expect(guest.getByLabel('Otomatik işaretleme')).toBeDisabled()
  await guest.keyboard.press('Escape')
  await page.getByText('Start match').click()
  await page.getByText('3 cards · 40 Karamelira').click()
  await guest.getByText('2 kart · 25 Karamelira').click()
  await expect(page.locator('.tb-ticket')).toHaveCount(3)
  await expect(guest.locator('.tb-ticket')).toHaveCount(2)
  const input = page.getByLabel('Chat message')
  await input.pressSequentially('dmlr')
  await input.press('Enter')
  await expect(guest.getByRole('log')).toContainText('dmlr')
  await expect(other.getByRole('log')).not.toContainText('dmlr')
  await expect(page.getByRole('button', { name: 'Draw number' })).toBeEnabled()
  await expect(page.locator('.tb-balls b')).toHaveText('…')
  await page.getByText('Draw number').click()
  await expect(guest.locator('.tb-balls b')).toHaveText(/^\d+$/)
})
test('eliminated player can switch live seats while continuing to call', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Create room').click()
  for (let i = 0; i < 2; i++) await page.getByText('Add bot').click()
  await page.getByText('Start match').click()
  await page.getByText('1 card · 10 Karamelira').click()
  await chooseTickets(page, 1)
  const watch = page.locator('.tb-spectate output')
  const draw = page.getByRole('button', { name: 'Draw number' })
  for (let i = 0; i < 70 && !(await watch.isVisible()); i++) {
    await draw.click()
    await expect(
      page.getByText(i + 1 + ' / 90 ·', { exact: false }),
    ).toBeVisible()
    await expect(draw).toBeEnabled()
  }
  await expect(watch).toBeVisible()
  const previews = page.locator('.tb-spectate .tb-watch-card')
  const first = await watch.innerText()
  await page.getByRole('button', { name: 'Next player' }).click()
  const second = await watch.innerText()
  expect(second).not.toBe(first)
  await page.keyboard.press('ArrowLeft')
  await expect(watch).toHaveText(first)
  await page.keyboard.press('ArrowRight')
  await expect(watch).toHaveText(second)
  await page.getByRole('button', { name: 'Game settings' }).click()
  await expect(page.getByLabel('Automatic marking')).toBeDisabled()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Escape')
  await expect(watch).toHaveText(second)
  await page.getByText('Room chat').click()
  await page.getByLabel('Chat message').press('ArrowLeft')
  await expect(watch).toHaveText(second)
  await page.getByText('Room chat').click()
  const original = await previews.count()
  await expect(previews.first().locator('.tb-watch-grid > span')).toHaveCount(
    27,
  )
  await expect(
    previews.first().locator('.tb-watch-grid > span:empty').first(),
  ).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await page.setViewportSize({ width: 375, height: 800 })
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
  for (let i = 0; i < 5; i++) {
    const previous = await page.locator('.tb-current b').innerText()
    await draw.click()
    await expect(page.locator('.tb-current b')).not.toHaveText(previous)
    await expect(page.locator('.tb-current b')).toHaveText(/^\d+$/)
    expect(await page.locator('.tb-spectate').count()).toBe(1)
    expect(await previews.count()).toBe(original)
  }
  await expect(watch).toHaveText(second)
  await expect(
    page.locator('.tb-spectate .tb-watch-card').first(),
  ).toBeVisible()
  await expect(page.locator('.tb-spectate button.number')).toHaveCount(0)
  await draw.click()
  await expect(draw).toBeEnabled()
})

test('only the host can pause and resume synchronized automatic draws', async ({
  page,
  context,
}) => {
  await page.goto('/tombala')
  await page.getByLabel('Your name').fill('Ada')
  await page.getByText('Game settings').click()
  await expect(page.getByLabel('Automatic draws')).not.toBeChecked()
  await page.getByLabel('Automatic draws').check()
  await page.getByLabel('Draw interval').selectOption('3')
  await page.keyboard.press('Escape')
  await page.getByText('Create room').click()
  const guest = await context.newPage()
  await guest.setViewportSize({ width: 375, height: 800 })
  await guest.goto(await page.getByLabel('Invite link').inputValue())
  await guest.locator('#language-selector').selectOption('tr')
  await guest.getByLabel('Adın').fill('Bob')
  await guest.getByText('Katıl', { exact: true }).click()
  await page.getByText('Start match').click()
  await page.getByText('1 card · 10 Karamelira').click()
  await chooseTickets(page, 1)
  await guest.getByText('1 kart · 10 Karamelira').click()
  await chooseTickets(guest, 1)
  await expect(guest.getByText('Duraklat', { exact: true })).toHaveCount(0)
  await expect(page.locator('.tb-current b')).toHaveText(/^\d+$/)
  const first = await page.locator('.tb-current b').innerText()
  await page.getByText('Pause draws', { exact: true }).click()
  await expect(guest.getByText('Çekiliş duraklatıldı')).toBeVisible()
  await page.keyboard.press('d')
  await page.waitForTimeout(3300)
  await expect(guest.locator('.tb-current b')).toHaveText(first)
  await page.getByText('Resume draws').click()
  await expect(guest.locator('.tb-current span')).toHaveText(first)
  await expect(page.locator('.tb-current b')).toHaveText(
    await guest.locator('.tb-current b').innerText(),
  )
})

for (const lang of ['en', 'tr']) {
  test('welcome guide and keyboard FAQ in ' + lang, async ({ page }) => {
    const tr = lang === 'tr'
    const width = tr ? 375 : 1280
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/tombala')
    await page.locator('#language-selector').selectOption(lang)
    const name = page.getByLabel(tr ? 'Adın' : 'Your name')
    await name.fill('Ada')
    await expect(
      page.getByRole('button', { name: tr ? 'Oda kur' : 'Create room' }),
    ).toBeInViewport()
    await expect(
      page
        .getByRole('list', { name: tr ? 'Nasıl oynanır?' : 'How to play' })
        .getByRole('listitem'),
    ).toHaveCount(3)
    const question = page.getByText(
      tr ? 'Bir sayıyı kaçırırsam ne olur?' : 'What if I miss a number?',
    )
    await question.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByText(/12, 34/)).toBeVisible()
    await expect(name).toHaveValue('Ada')
    await page.keyboard.press('Enter')
    await expect(page.getByText(/12, 34/)).toBeHidden()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
  })
}
