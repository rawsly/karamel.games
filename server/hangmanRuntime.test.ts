// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { Buffer } from 'node:buffer'
import { expect, it } from 'vitest'
import WebSocket from 'ws'
import type { HangmanFrame } from '../src/shared/hangman.ts'
import { readFileSync } from 'node:fs'
const caddy = readFileSync(new URL('../Caddyfile', import.meta.url), 'utf8')
const dockerfile = readFileSync(
  new URL('../Dockerfile', import.meta.url),
  'utf8',
)
it('routes Hangman through production Caddy and includes its shared protocol in the relay image', () => {
  expect(caddy).toMatch(/@rooms path[^\n]*\/ws\/hangman/)
  expect(dockerfile).toContain('COPY src/shared ./src/shared')
  expect(dockerfile).toContain('COPY server ./server')
})
it('serves real Hangman rooms from the production Node entrypoint without logging private content', async () => {
  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const address = probe.address()
  if (!address || typeof address === 'string') throw Error('port')
  const port = address.port
  await new Promise<void>((resolve) => probe.close(() => resolve()))
  const origin = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, ['server/index.ts'], {
    cwd: process.cwd(),
    windowsHide: true,
    env: {
      ...process.env,
      CHAT_PORT: String(port),
      CHAT_ORIGINS: origin,
      CHAT_TRUST_PROXY: '0',
      API_FOOTBALL_DATABASE: ':memory:',
      API_FOOTBALL_KEY: '',
      LOG_LEVEL: 'info',
    },
  })
  let logs = ''
  child.stdout.on('data', (data: Buffer) => {
    logs += data.toString()
  })
  child.stderr.on('data', (data: Buffer) => {
    logs += data.toString()
  })
  const sockets: WebSocket[] = []
  try {
    await expect
      .poll(() => logs.includes('server_started'), { timeout: 5000 })
      .toBe(true)
    expect((await fetch(`${origin}/healthz`)).status).toBe(200)
    async function connect() {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/hangman`, { origin })
      sockets.push(ws)
      const frames: HangmanFrame[] = []
      ws.on('message', (data) =>
        frames.push(
          JSON.parse(
            Buffer.concat(
              Array.isArray(data) ? data : [Buffer.from(data as Buffer)],
            ).toString(),
          ) as HangmanFrame,
        ),
      )
      await once(ws, 'open')
      return {
        ws,
        get state() {
          return frames.filter((f) => f.type === 'state').at(-1)
        },
      }
    }
    const host = await connect()
    host.ws.send(
      JSON.stringify({
        type: 'create',
        name: 'PrivateChooser',
        language: 'en',
      }),
    )
    await expect.poll(() => host.state?.room).toBeTruthy()
    const room = host.state!.room
    const guest = await connect()
    guest.ws.send(
      JSON.stringify({ type: 'join', room, name: 'PrivateGuesser' }),
    )
    await expect.poll(() => host.state?.state.players.length).toBe(2)
    host.ws.send(JSON.stringify({ type: 'start' }))
    await expect.poll(() => host.state?.state.choices.length).toBe(3)
    const word = host.state!.state.choices[0].word,
      round = host.state!.state.round
    host.ws.send(JSON.stringify({ type: 'select', index: 0, round, turn: 0 }))
    await expect.poll(() => guest.state?.state.phase).toBe('guessing')
    expect(guest.state!.state.secret).toBeNull()
    guest.ws.send(JSON.stringify({ type: 'word', text: word, round, turn: 1 }))
    await expect.poll(() => host.state?.state.phase).toBe('reveal')
    guest.ws.send(JSON.stringify({ type: 'chat', text: 'PrivateChatContent' }))
    await expect.poll(() => host.state?.state.messages.length).toBe(1)
    expect(logs).not.toContain('PrivateChooser')
    expect(logs).not.toContain('PrivateGuesser')
    expect(logs).not.toContain('PrivateChatContent')
    expect(logs).not.toContain(room)
    expect(logs).not.toContain(word)
  } finally {
    sockets.forEach((ws) => ws.terminate())
    if (child.exitCode === null) {
      const exited = once(child, 'exit')
      child.kill()
      await exited
    }
  }
}, 15000)
