import { chooseTickets } from './tombalaHelpers.ts'
import { test, expect, chromium, type Page } from '@playwright/test'

async function enter(page: Page, name: string, url = '/tombala') {
  await page.goto(url)
  await page.getByLabel('Your name').fill(name)
  await page
    .getByRole('button', {
      name: url.includes('?') ? 'Join room' : 'Create room',
    })
    .click()
  await expect(page.getByLabel('Invite link')).toBeVisible()
}
test('denial keeps the player in the room without audio', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: () => {
        document.documentElement.dataset.requested = 'yes'
        return Promise.reject(new DOMException('', 'NotAllowedError'))
      },
    })
  })
  await enter(page, 'Ada')
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-requested',
    'yes',
  )
  await page.getByText('Join voice chat').click()
  await expect(page.getByRole('alert')).toContainText('Microphone')
  await page.getByText('Add bot').click()
  await page.getByText('Start match').click()
  await expect(page.getByText('1 card · 10 Karamelira')).toBeVisible()
})

test('local synthetic audio crosses peers only inside a joined room, then mutes and stops', async ({
  baseURL,
}) => {
  const browser = await chromium.launch({
    args: [
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--autoplay-policy=no-user-gesture-required',
    ],
  })
  try {
    const create = async () => {
      const page = await browser.newPage({
        baseURL,
        permissions: ['microphone'],
      })
      await page.addInitScript(() => {
        const get = navigator.mediaDevices.getUserMedia.bind(
          navigator.mediaDevices,
        )
        navigator.mediaDevices.getUserMedia = async (options) => {
          const stream = await get(options)
          const track = stream.getAudioTracks()[0]
          window.addEventListener('test-silence', () => {
            track.enabled = false
          })
          window.addEventListener('test-sound', () => {
            track.enabled = true
          })
          Object.defineProperty(window, 'capture', {
            get: () => track.readyState,
          })
          return stream
        }
      })
      return page
    }
    const a = await create(),
      b = await create(),
      other = await create()
    await enter(a, 'Ada')
    await enter(b, 'Bob', await a.getByLabel('Invite link').inputValue())
    await enter(other, 'Cat')
    await a.getByText('Join voice chat').click()
    await other.getByText('Join voice chat').click()
    await expect(a.getByText('Mute', { exact: true })).toBeVisible()
    expect(await b.evaluate(() => Reflect.has(window, 'capture'))).toBe(false)
    await b.getByText('Join voice chat').click()
    await expect(b.locator('audio')).toHaveCount(1, { timeout: 9000 })
    await expect(a.locator('audio')).toHaveCount(1)
    await expect(other.locator('audio')).toHaveCount(0)
    const level = async (page: Page) =>
      page.locator('audio').evaluate(async (el) => {
        if (
          !(el instanceof HTMLAudioElement) ||
          !(el.srcObject instanceof MediaStream)
        )
          throw Error('No audio stream')
        const ctx = new AudioContext()
        await ctx.resume()
        const analyser = ctx.createAnalyser()
        ctx.createMediaStreamSource(el.srcObject).connect(analyser)
        const samples = new Float32Array(2048)
        let peak = 0
        for (let i = 0; i < 30; i++) {
          await new Promise((resolve) => setTimeout(resolve, 25))
          analyser.getFloatTimeDomainData(samples)
          for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
        }
        await ctx.close()
        return peak
      })
    await expect.poll(() => level(b)).toBeGreaterThan(0.01)
    await expect.poll(() => level(a)).toBeGreaterThan(0.01)
    await a.getByText('Start match').click()
    await a.getByText('1 card · 10 Karamelira').click()
    await chooseTickets(a, 1)
    await b.getByText('1 card · 10 Karamelira').click()
    await chooseTickets(b, 1)
    await a.getByText('Game settings').click()
    await a.getByLabel('Game sounds').uncheck()
    await a.keyboard.press('Escape')
    await a.getByText('Draw number').click()
    await expect.poll(() => level(b)).toBeGreaterThan(0.01)
    await expect(a.getByText('Mute', { exact: true })).toBeVisible()
    await expect(b.locator('.tb-current b')).toHaveText(/^\d+$/)
    const remote = b.locator('.tb-seat .tb-avatar')
    const local = a.locator('.tb-self .tb-avatar')
    await expect(remote).toHaveAttribute('aria-label', 'Ada · Speaking')
    await expect(local).toHaveAttribute('data-voice', 'speaking')
    await expect(remote).toHaveCSS('outline-color', 'rgb(74, 222, 128)')
    await a.evaluate(() => window.dispatchEvent(new Event('test-silence')))
    await expect(remote).toHaveAttribute('data-voice', 'idle')
    await expect(remote.locator('svg')).toHaveCount(0)
    await a.evaluate(() => window.dispatchEvent(new Event('test-sound')))
    await expect(remote).toHaveAttribute('data-voice', 'speaking')
    const name = a.getByRole('textbox', { name: 'Card 1 name' })
    await name.fill('')
    await name.pressSequentially('mldr')
    await expect(a.getByText('Mute', { exact: true })).toBeVisible()
    await expect(a.locator('.tb-current span')).toHaveCount(0)
    await name.press('Enter')
    await a.keyboard.press('m')
    await expect(remote).toHaveAttribute('aria-label', 'Ada · Microphone muted')
    await expect(remote.locator('svg')).toBeVisible()
    await expect(local.locator('svg')).toBeVisible()
    await expect(remote).toHaveCSS('outline-style', 'none')
    await b.locator('#language-selector').selectOption('tr')
    await expect(remote).toHaveAttribute('aria-label', 'Ada · Mikrofon kapalı')
    await expect.poll(() => level(b)).toBeLessThan(0.005)
    await a.getByText('Unmute', { exact: true }).click()
    await expect.poll(() => level(b)).toBeGreaterThan(0.01)
    await expect(remote).toHaveAttribute('data-voice', 'speaking')
    await expect(remote.locator('svg')).toHaveCount(0)
    await a.keyboard.press('l')
    await expect(remote).toHaveAttribute('data-voice', 'idle')
    expect(
      await a.evaluate(() => Reflect.get(window, 'capture') as string),
    ).toBe('ended')
    await expect(b.locator('audio')).toHaveCount(0)
    await expect(a.getByText('Draw number')).toBeEnabled()
    await expect(b.locator('.tb-self .tb-avatar')).toHaveAttribute(
      'aria-label',
      'Bob · Konuşuyor',
    )
    await b.getByText('Masadan ayrıl').click()
    await expect
      .poll(() => b.evaluate(() => Reflect.get(window, 'capture') as string))
      .toBe('ended')
  } finally {
    await browser.close()
  }
})
