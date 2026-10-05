// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { Buffer } from 'node:buffer'
import WebSocket from 'ws'
import { expect, it } from 'vitest'
import { attachDrawingRelay } from './drawingRelay.ts'
import type { DrawingState } from './drawingGame.ts'
import type { PublicDrawingRoom } from './drawingSettings.ts'

it('lists public studios only, enforces settings and applies the selected capacity', async () => {
  const server = createServer(),
    relay = attachDrawingRelay(server, { origins: ['http://test.local'] })
  const sockets: WebSocket[] = []
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('address')
  const port = address.port
  async function client() {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/drawing`, {
      origin: 'http://test.local',
    })
    sockets.push(ws)
    const frames: {
      type: string
      rooms?: PublicDrawingRoom[]
      state?: DrawingState
      code?: string
    }[] = []
    ws.on('message', (data) =>
      frames.push(
        JSON.parse(
          (Array.isArray(data)
            ? Buffer.concat(data)
            : Buffer.isBuffer(data)
              ? data
              : Buffer.from(data)
          ).toString('utf8'),
        ) as (typeof frames)[number],
      ),
    )
    await once(ws, 'open')
    return { ws, frames, send: (v: object) => ws.send(JSON.stringify(v)) }
  }
  try {
    const a = await client(),
      b = await client(),
      c = await client(),
      d = await client()
    a.send({
      type: 'create',
      room: 'a'.repeat(32),
      name: 'Public cat',
      target: 500,
      language: 'tr',
      maxPlayers: 2,
      visibility: 'public',
      category: 'foods',
    })
    b.send({
      type: 'create',
      room: 'b'.repeat(32),
      name: 'Private cat',
      target: 500,
      language: 'en',
      maxPlayers: 8,
      visibility: 'private',
      category: 'animals',
    })
    await expect.poll(() => a.frames.at(-1)?.type).toBe('state')
    await expect.poll(() => b.frames.at(-1)?.type).toBe('state')
    c.send({ type: 'list' })
    await expect.poll(() => c.frames.at(-1)?.type).toBe('rooms')
    expect(c.frames.at(-1)?.rooms).toEqual([
      {
        room: 'a'.repeat(32),
        host: 'Public cat',
        players: 1,
        maxPlayers: 2,
        target: 500,
        language: 'tr',
        category: 'foods',
        playing: false,
      },
    ])
    expect(JSON.stringify(c.frames)).not.toContain('Private cat')
    c.send({ type: 'join', room: 'a'.repeat(32), name: 'Guest' })
    await expect.poll(() => a.frames.at(-1)?.state?.players.length).toBe(2)
    d.send({ type: 'join', room: 'a'.repeat(32), name: 'Third' })
    await expect.poll(() => d.frames.at(-1)?.code).toBe('full')
    d.send({
      type: 'create',
      room: 'd'.repeat(32),
      name: 'Bad settings',
      target: 500,
      language: 'en',
      maxPlayers: 100,
      visibility: 'public',
      category: 'animals',
    })
    await expect.poll(() => d.frames.at(-1)?.code).toBe('unavailable')
    d.send({
      type: 'create',
      room: 'd'.repeat(32),
      name: 'Bad category',
      target: 500,
      language: 'en',
      maxPlayers: 2,
      visibility: 'private',
      category: 'unknown',
    })
    await expect
      .poll(() => d.frames.filter((f) => f.type === 'error').length)
      .toBe(3)
  } finally {
    sockets.forEach((ws) => ws.terminate())
    await relay.close()
    await new Promise<void>((r) => server.close(() => r()))
  }
})
