import { test, expect, type Page } from '@playwright/test'
async function enter(page: Page, name: string, create = false) {
  await page.getByLabel('Your name', { exact: true }).fill(name)
  await page
    .getByRole('button', {
      name: create ? 'Create room' : 'Join room',
      exact: true,
    })
    .click()
  await expect(
    page.getByRole('region', { name: 'Scoreboard', exact: true }),
  ).toContainText(name)
}
async function pick(page: Page) {
  const choice = page
    .getByRole('group', { name: 'Choose your word', exact: true })
    .getByRole('button')
    .first()
  await expect(choice).toBeVisible()
  const word = await choice.locator('strong').innerText()
  const text = await choice.innerText()
  const values = text.match(/(\d+) points · (\d+) per letter/)
  if (!values) throw Error('Missing word value')
  await choice.click()
  return { word, points: Number(values[1]), rate: Number(values[2]) }
}
async function wordGuess(page: Page, word: string) {
  await page
    .getByRole('button', { name: 'Guess the word!', exact: true })
    .click()
  await page.getByLabel('Your word guess', { exact: true }).fill(word)
  await page
    .getByRole('button', { name: 'Submit word guess', exact: true })
    .click()
}

test('keyboard guessing leaves chat and private word input alone and ignores chooser shortcuts', async ({
  browser,
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/hangman?mode=online')
  await enter(page, 'Host', true)
  const invite = await page
    .getByRole('textbox', { name: 'Invite link', exact: true })
    .inputValue()
  const context = await browser.newContext()
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const guest = await context.newPage()
  try {
    await guest.goto(invite)
    await enter(guest, 'Guest')
    await page.getByRole('button', { name: 'Start match', exact: true }).click()
    const chosen = await pick(page)
    const letter = chosen.word[0]
    await page.keyboard.press(letter)
    await guest
      .getByLabel('Chat message', { exact: true })
      .pressSequentially('typing letters')
    await expect(
      guest.getByRole('button', { name: letter, exact: true }),
    ).toBeEnabled()
    await guest
      .getByRole('heading', { name: 'Hangman with friends', exact: true })
      .click()
    await guest.keyboard.press(`Control+${letter}`)
    await expect(
      guest.getByRole('button', { name: letter, exact: true }),
    ).toBeEnabled()
    await guest.keyboard.press(letter.toLowerCase())
    await expect(
      guest.getByRole('button', { name: letter, exact: true }),
    ).toBeDisabled()
    await guest
      .getByRole('button', { name: 'Guess the word!', exact: true })
      .click()
    await expect(
      guest.getByLabel('Your word guess', { exact: true }),
    ).toBeFocused()
    await guest
      .getByLabel('Your word guess', { exact: true })
      .pressSequentially(chosen.word.toLowerCase())
    await expect(
      guest.getByRole('button', { name: 'Submit word guess', exact: true }),
    ).toBeEnabled()
    await guest.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(guest.getByRole('status')).toContainText('Your turn!')
    await wordGuess(guest, chosen.word)
    await expect(page.getByRole('status')).toContainText(chosen.word)
  } finally {
    await context.close()
  }
})

test('invalid and missing invites fail clearly and recover by creating a fresh room', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/hangman?room=invalid')
  await page.getByLabel('Your name', { exact: true }).fill('Player')
  await expect(
    page.getByRole('button', { name: 'Join room', exact: true }),
  ).toBeDisabled()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Room code', { exact: true }).fill('zzzzzzzz')
  await page.getByRole('button', { name: 'Join room', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('room')
  await page.getByLabel('Room code', { exact: true }).fill('')
  await page.getByRole('button', { name: 'Create room', exact: true }).click()
  await expect(
    page.getByRole('region', { name: 'Scoreboard', exact: true }),
  ).toContainText('Player')
  await expect(
    page.getByRole('button', { name: 'Start match', exact: true }),
  ).toBeDisabled()
  await page.getByRole('button', { name: 'Leave room', exact: true }).click()
  await expect(
    page.getByRole('button', { name: 'Create room', exact: true }),
  ).toBeVisible()
})
test('two friends join an invite, rent a word, guess letters, and rotate the chooser', async ({
  browser,
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/hangman?mode=online')
  await enter(page, 'Alice', true)
  const invite = await page
    .getByRole('textbox', { name: 'Invite link', exact: true })
    .inputValue()
  const context = await browser.newContext()
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const guest = await context.newPage()
  try {
    await guest.goto(invite)
    await enter(guest, 'Bob')
    await page.getByRole('button', { name: 'Start match', exact: true }).click()
    const chosen = await pick(page)
    await expect(guest.getByText(chosen.word, { exact: true })).toHaveCount(0)
    const letter = chosen.word[0]
    await guest.getByRole('button', { name: letter, exact: true }).click()
    await expect(
      guest.getByRole('button', { name: letter, exact: true }),
    ).toBeDisabled()
    await expect(guest.getByRole('status')).toContainText('Your turn!')
    await wordGuess(guest, chosen.word)
    await expect(page.getByRole('status')).toContainText(chosen.word)
    const scoreboard = page.getByRole('region', {
      name: 'Scoreboard',
      exact: true,
    })
    await expect(
      scoreboard.locator('li').filter({ hasText: 'Bob' }),
    ).toContainText(`${100 + chosen.points} points`)
    await expect(
      scoreboard.locator('li').filter({ hasText: 'Alice' }),
    ).toContainText('100 points')
    await page.getByRole('button', { name: 'Next round', exact: true }).click()
    await expect(
      guest.getByRole('group', { name: 'Choose your word', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('status')).toContainText(
      'Bob is choosing a word',
    )
  } finally {
    await context.close()
  }
})
test('three players take turns, share chat, earn per-position rewards, and finish three equal rotations', async ({
  browser,
  page,
}) => {
  test.setTimeout(60000)
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/hangman?mode=online')
  await enter(page, 'Alice', true)
  const invite = await page
    .getByRole('textbox', { name: 'Invite link', exact: true })
    .inputValue()
  const contexts = await Promise.all([
    browser.newContext(),
    browser.newContext(),
  ])
  const guests: Page[] = []
  try {
    for (let i = 0; i < 2; i++) {
      await contexts[i].addInitScript(() =>
        localStorage.setItem('karamel.games.language', 'en'),
      )
      const guest = await contexts[i].newPage()
      guests.push(guest)
      await guest.goto(invite)
      await enter(guest, i === 0 ? 'Bob' : 'Charlie')
    }
    const pages = [page, ...guests],
      names = ['Alice', 'Bob', 'Charlie']
    await expect(
      page.getByRole('region', { name: 'Scoreboard' }).locator('li'),
    ).toHaveCount(3)
    await guests[0]
      .getByLabel('Chat message', { exact: true })
      .fill('Ready, friends!')
    await guests[0].getByRole('button', { name: 'Send', exact: true }).click()
    await expect(guests[1].getByRole('log')).toContainText(
      'Bob: Ready, friends!',
    )
    await page.getByRole('button', { name: 'Start match', exact: true }).click()
    for (let n = 0; n < 9; n++) {
      const chooser = pages[n % 3],
        first = pages[(n + 1) % 3],
        second = pages[(n + 2) % 3]
      const chosen = await pick(chooser)
      await expect(
        second.getByRole('button', { name: chosen.word[0], exact: true }),
      ).toBeDisabled()
      await first
        .getByRole('button', { name: chosen.word[0], exact: true })
        .click()
      await expect(
        first.getByRole('button', { name: 'Guess the word!', exact: true }),
      ).toBeDisabled()
      await expect(second.getByRole('status')).toContainText('Your turn!')
      await wordGuess(second, chosen.word)
      const found = [...chosen.word].filter((l) => l === chosen.word[0]).length
      const awards = page.getByRole('region', {
        name: 'Round rewards',
        exact: true,
      })
      await expect(awards).toContainText(
        `${names[(n + 1) % 3]}: +${found * chosen.rate}`,
      )
      await expect(awards).toContainText(
        `${names[(n + 2) % 3]}: +${chosen.points - found * chosen.rate}`,
      )
      await page
        .getByRole('button', { name: 'Next round', exact: true })
        .click()
    }
    await expect(
      page.getByRole('heading', { name: 'Match complete', exact: true }),
    ).toBeVisible()
    await expect(page.getByRole('status')).toContainText(/Winner|Joint winners/)
    const scoreboard = page.getByRole('region', {
      name: 'Scoreboard',
      exact: true,
    })
    for (const name of names)
      await expect(
        scoreboard.locator('li').filter({ hasText: name }),
      ).toContainText('3 chooser turns')
    await page
      .getByRole('button', { name: 'Play another match', exact: true })
      .click()
    for (const name of names)
      await expect(
        scoreboard.locator('li').filter({ hasText: name }),
      ).toContainText('100 points')
  } finally {
    await Promise.all(contexts.map((context) => context.close()))
  }
})
test('shows penalties and per-round attempts; disconnect resets a match fairly on mobile', async ({
  browser,
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/hangman?mode=online')
  await enter(page, 'Alice', true)
  const invite = await page
    .getByRole('textbox', { name: 'Invite link', exact: true })
    .inputValue()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  })
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  const guest = await context.newPage()
  try {
    await guest.goto(invite)
    await enter(guest, 'Bob')
    await page.getByRole('button', { name: 'Start match', exact: true }).click()
    const chosen = await pick(page)
    const wrong = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(
      (l) => !chosen.word.includes(l),
    )!
    await guest.getByRole('button', { name: wrong, exact: true }).click()
    await expect(
      guest
        .getByRole('region', { name: 'Scoreboard' })
        .locator('li')
        .filter({ hasText: 'Bob' }),
    ).toContainText('90 points')
    await wordGuess(guest, 'NOTAWORD')
    await expect(
      guest
        .getByRole('region', { name: 'Scoreboard' })
        .locator('li')
        .filter({ hasText: 'Bob' }),
    ).toContainText(`${Math.max(0, 90 - Math.ceil(chosen.points / 2))} points`)
    await expect(
      guest.getByRole('button', { name: 'Guess the word!', exact: true }),
    ).toBeDisabled()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390)
    await page.screenshot({
      path: 'outputs/hangman/online-mobile.png',
      fullPage: true,
    })
    await guest.getByRole('button', { name: 'Leave room', exact: true }).click()
    await expect(page.getByText(/The match was cancelled/)).toBeVisible()
    await expect(
      page.getByRole('region', { name: 'Scoreboard' }).locator('li'),
    ).toHaveCount(1)
    await expect(
      page.getByRole('button', { name: 'Start match', exact: true }),
    ).toBeDisabled()
  } finally {
    await context.close()
  }
})
test('uses Turkish words and letters independently of the interface language', async ({
  browser,
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'en'),
  )
  await page.goto('/hangman?mode=online')
  await page.getByLabel('Word language', { exact: true }).selectOption('tr')
  await enter(page, 'Alice', true)
  const invite = await page
    .getByRole('textbox', { name: 'Invite link', exact: true })
    .inputValue()
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  })
  await context.addInitScript(() =>
    localStorage.setItem('karamel.games.language', 'tr'),
  )
  const guest = await context.newPage()
  try {
    await guest.goto(invite)
    await guest.getByLabel('Adın', { exact: true }).fill('İpek')
    await guest
      .getByRole('button', { name: 'Odaya katıl', exact: true })
      .click()
    await expect(
      guest.getByRole('region', { name: 'Puan tablosu', exact: true }),
    ).toContainText('İpek')
    await page.getByRole('button', { name: 'Start match', exact: true }).click()
    const chosen = await pick(page)
    await expect(
      guest.getByRole('button', { name: 'Ğ', exact: true }),
    ).toBeEnabled()
    await expect(
      guest.getByRole('button', { name: 'Q', exact: true }),
    ).toHaveCount(0)
    await guest
      .getByRole('combobox', { name: 'Dil', exact: true })
      .selectOption('en')
    await expect(
      guest.getByRole('button', { name: 'Ğ', exact: true }),
    ).toBeEnabled()
    await wordGuess(guest, chosen.word.toLocaleLowerCase('tr'))
    await expect(
      guest.getByRole('heading', { name: 'Word found!', exact: true }),
    ).toBeVisible()
    expect(
      await guest.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390)
  } finally {
    await context.close()
  }
})
