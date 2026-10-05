import { expect, test, type Page, type WebSocketRoute } from '@playwright/test'

test('homepage machine artwork fits desktop and mobile and opens Enigma', async ({
  page,
}) => {
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    const art = page.getByTestId('enigma-card-illustration')
    await art.scrollIntoViewIfNeeded()
    await expect(art).toBeVisible()
    const box = await art.boundingBox()
    expect(box!.width).toBeGreaterThan(150)
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(width)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    await page.screenshot({ path: `test-results/enigma-homepage-${width}.png` })
    await page.getByText('Enter room', { exact: true }).click()
    await expect(page).toHaveURL(/\/enigma$/)
  }
})

test('machine styles load on initial navigation and reload', async ({
  page,
}) => {
  await open(page)
  for (let load = 0; load < 2; load++) {
    await expect(page.locator('.enigma-exhibit')).toHaveCSS(
      'background-image',
      /radial-gradient/,
    )
    await expect(page.locator('.enigma-workspace-panels')).toHaveCSS(
      'display',
      'grid',
    )
    await page.reload()
  }
})

async function wire(page: Page, reverse = false) {
  for (const letter of reverse ? ['D', 'C', 'B', 'A'] : ['A', 'B', 'C', 'D'])
    await page
      .getByRole('button', { name: `Plugboard socket ${letter}`, exact: true })
      .click()
  await page
    .getByRole('button', { name: 'Change left rotor', exact: true })
    .click()
  await page
    .getByRole('button', { name: 'Advance right ring', exact: true })
    .click()
  await page
    .getByRole('button', { name: 'Advance middle starting rotor', exact: true })
    .click()
}
async function open(page: Page) {
  await page.goto('/enigma')
  await page.getByLabel('Language').selectOption('en')
}
async function compose(page: Page, text: string) {
  const machine = page.getByRole('region', {
    name: 'Interactive Enigma machine',
  })
  await machine.focus()
  await page.keyboard.type(text)
  await expect(page.getByTestId('machine-draft')).toHaveText(text)
  await page.getByRole('button', { name: 'Transmit', exact: false }).click()
  await expect(page.getByTestId('machine-draft')).toBeEmpty()
}

test('independent browsers wire matching machines and chat over real WebSockets', async ({
  page,
  browser,
}) => {
  const other = await browser.newContext()
  const partner = await other.newPage()
  const outsider = await browser.newContext()
  const different = await outsider.newPage()
  try {
    const frames: string[] = []
    page.on('websocket', (socket) =>
      socket.on('framesent', (frame) => frames.push(String(frame.payload))),
    )
    await open(page)
    await open(partner)
    await open(different)
    await expect(page.getByRole('textbox')).toHaveCount(0)
    await expect(page.getByRole('combobox')).toHaveCount(1) // Only the shared language selector.
    await wire(page)
    await wire(partner, true)
    for (const machine of [page, partner, different])
      await machine
        .getByRole('button', { name: 'Connect', exact: true })
        .click()
    await expect(
      page
        .getByRole('region', { name: 'Room conversation' })
        .getByRole('status'),
    ).toContainText('2 operators')
    await expect(
      partner
        .getByRole('region', { name: 'Room conversation' })
        .getByRole('status'),
    ).toContainText('2 operators')
    await expect(
      different
        .getByRole('region', { name: 'Room conversation' })
        .getByRole('status'),
    ).toContainText('1 operators')
    await expect(
      page.getByRole('button', { name: 'Change left rotor' }),
    ).toBeDisabled()
    await expect(
      page.getByRole('button', { name: 'Plugboard socket A', exact: true }),
    ).toBeDisabled()
    await compose(page, 'HELLO FRIEND')
    await expect(partner.getByRole('log')).toContainText('HELLO FRIEND')
    await expect(different.getByRole('log')).not.toContainText('HELLO FRIEND')
    await compose(partner, 'ROGER THAT')
    await expect(page.getByRole('log')).toContainText('ROGER THAT')
    const joined = JSON.parse(frames[0]) as Record<string, unknown>
    expect(joined).toMatchObject({
      type: 'join',
      room: expect.stringMatching(/^[a-f0-9]{64}$/),
    })
    expect(Object.keys(joined).sort()).toEqual(['room', 'type'])
    const message = JSON.parse(
      frames.find((f) => f.includes('ciphertext'))!,
    ) as Record<string, unknown>
    expect(message.ciphertext).not.toBe('HELLO FRIEND')
    expect(Object.keys(message).sort()).toEqual(['ciphertext', 'id', 'type'])
    await page.screenshot({
      path: 'test-results/enigma-room-desktop.png',
      fullPage: true,
    })
    await partner
      .getByRole('button', { name: 'Leave room', exact: true })
      .click()
    await expect(
      page
        .getByRole('region', { name: 'Room conversation' })
        .getByRole('status'),
    ).toContainText('1 operators')
    await partner.getByRole('button', { name: 'Connect', exact: true }).click()
    await expect(partner.getByRole('log')).not.toContainText('HELLO FRIEND')
    await page.getByRole('button', { name: 'Leave room', exact: true }).click()
    await expect(page.getByRole('log')).not.toContainText('ROGER THAT')
    await expect(
      page.getByRole('button', { name: 'Change left rotor' }),
    ).toBeEnabled()
    await page.setViewportSize({ width: 320, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByRole('button', { name: 'Overhead view' }).click()
    await expect(
      page.getByRole('region', { name: 'Interactive Enigma machine' }),
    ).toHaveAttribute('data-view', 'overhead')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320)
    await page.getByLabel('Language').selectOption('tr')
    await expect(
      page.getByRole('group', { name: 'Fiş Paneli', exact: true }),
    ).toBeVisible()
    await page.screenshot({
      path: 'test-results/enigma-room-mobile.png',
      fullPage: true,
    })
  } finally {
    await other.close()
    await outsider.close()
  }
})

test('machine sockets unplug and cancel selection; messages support erasing and clearing', async ({
  page,
}) => {
  await open(page)
  const socket = (c: string) =>
    page.getByRole('button', { name: `Plugboard socket ${c}`, exact: true })
  await socket('A').click()
  await expect(socket('A')).toHaveAttribute('aria-pressed', 'true')
  await socket('A').click()
  await expect(socket('A')).toHaveAttribute('aria-pressed', 'false')
  await socket('A').click()
  await socket('B').click()
  await expect(socket('A')).toHaveAttribute('data-connected', 'true')
  await socket('B').click()
  await expect(socket('A')).toHaveAttribute('data-connected', 'false')
  await page.getByRole('button', { name: 'Keyboard: A', exact: true }).click()
  await expect(page.getByTestId('machine-output')).toHaveText('B')
  await page.getByRole('button', { name: 'Backspace', exact: true }).click()
  await expect(page.getByTestId('machine-draft')).toBeEmpty()
  await page.getByRole('region', { name: 'Interactive Enigma machine' }).focus()
  await page.keyboard.type('hello')
  await page.getByRole('button', { name: 'Clear message', exact: true }).click()
  await expect(page.getByTestId('machine-draft')).toBeEmpty()
})

test('unexpected socket failure preserves draft and allows explicit reconnection', async ({
  page,
}) => {
  let routed: WebSocketRoute | undefined
  await page.routeWebSocket('**/ws/enigma', (ws) => {
    routed = ws
    ws.connectToServer()
  })
  await open(page)
  await page
    .getByRole('button', { name: 'Advance left ring', exact: true })
    .click()
  await page.getByRole('button', { name: 'Connect', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Leave room', exact: true }),
  ).toBeVisible()
  await page.getByRole('region', { name: 'Interactive Enigma machine' }).focus()
  await page.keyboard.type('UNSENT')
  // Close the real server-backed connection at the transport boundary.
  await routed!.close({ code: 1011, reason: 'Test connection loss' })
  await expect(
    page.getByRole('region', { name: 'Room conversation' }).getByRole('status'),
  ).toContainText('Connection lost', { timeout: 15000 })
  await expect(page.getByTestId('machine-draft')).toHaveText('UNSENT')

  await page.getByRole('button', { name: 'Reconnect', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Leave room', exact: true }),
  ).toBeVisible()
  await expect(page.getByTestId('machine-draft')).toHaveText('UNSENT')
  await expect(page.getByRole('log')).not.toContainText('UNSENT')
})

test('workspace keeps chat visible beside the machine and supports fullscreen and mobile panels', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await open(page)
  const workspace = page.getByRole('main')
  const chat = page.getByRole('region', { name: 'Room conversation' })
  const machinePane = page.getByTestId('enigma-machine-pane')
  const machineBox = await machinePane.boundingBox(),
    chatBox = await chat.boundingBox()
  expect(machineBox).not.toBeNull()
  expect(chatBox).not.toBeNull()
  expect(chatBox!.x).toBeGreaterThanOrEqual(machineBox!.x + machineBox!.width)
  expect(Math.abs(chatBox!.y - machineBox!.y)).toBeLessThan(2)
  await expect(chat).toBeInViewport({ ratio: 1 })
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight),
  ).toBeLessThanOrEqual(720)
  await page.getByRole('button', { name: 'Connect', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Leave room', exact: true }),
  ).toBeVisible()
  await compose(page, 'VISIBLE CHAT')
  await expect(chat.getByText('VISIBLE CHAT', { exact: true })).toBeInViewport()
  await machinePane.evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
  await expect(chat.getByText('VISIBLE CHAT', { exact: true })).toBeInViewport()
  await page.getByRole('button', { name: 'Full screen', exact: true }).click()
  await expect(workspace).toHaveAttribute('data-expanded', 'true')
  await expect(
    page.getByRole('button', { name: 'Exit full screen' }),
  ).toBeFocused()
  await expect(chat.getByText('VISIBLE CHAT', { exact: true })).toBeInViewport()
  await page.screenshot({
    path: 'test-results/enigma-workspace-fullscreen.png',
  })
  await page.keyboard.press('Escape')
  await expect(workspace).toHaveAttribute('data-expanded', 'false')
  await expect(
    page.getByRole('button', { name: 'Full screen', exact: true }),
  ).toBeFocused()
  await expect(
    page.getByRole('button', { name: 'Leave room', exact: true }),
  ).toBeVisible()
  await page.setViewportSize({ width: 320, height: 800 })
  await page.getByRole('button', { name: 'Chat', exact: true }).click()
  await expect(chat.getByText('VISIBLE CHAT', { exact: true })).toBeInViewport()
  await expect(machinePane).toBeHidden()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight),
  ).toBeLessThanOrEqual(800)
  await page.screenshot({
    path: 'test-results/enigma-workspace-mobile-chat.png',
  })
  await page.getByRole('button', { name: 'Machine', exact: true }).click()
  await expect(chat).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'Leave room', exact: true }),
  ).toBeVisible()
})

test('compact desktop workspace does not require horizontal machine scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 720 })
  await open(page)
  const pane = page.getByTestId('enigma-machine-pane')
  expect(
    await pane.evaluate((element) => element.scrollWidth - element.clientWidth),
  ).toBeLessThanOrEqual(1)
  await expect(
    page.getByRole('region', { name: 'Room conversation' }),
  ).toBeInViewport({ ratio: 1 })
})
