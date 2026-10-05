// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import WebSocket from 'ws'
import { afterEach, expect, it } from 'vitest'
import { attachDrawingRelay } from './drawingRelay.ts'
import { Buffer } from 'node:buffer'
import type { DrawingState } from './drawingGame.ts'

const cleanup: (() => Promise<void>)[] = []
afterEach(async () => {
  for (const close of cleanup.splice(0)) await close()
})
it('assigns short IDs to new rooms, joins them and never overwrites an occupied room', async () => {
  const server = createServer()
  const relay = attachDrawingRelay(server, { origins: ['http://test.local'] })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('address')
  const sockets: WebSocket[] = []
  cleanup.push(async () => {
    sockets.forEach((socket) => socket.terminate())
    await relay.close()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  })
  const connect = async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${address.port}/ws/drawing`, {
      origin: 'http://test.local',
    })
    sockets.push(ws)
    const frames: {
      type: string
      room?: string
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
    return {
      ws,
      frames,
      send: (value: object) => ws.send(JSON.stringify(value)),
    }
  }
  const host = await connect()
  host.send({
    type: 'create',
    name: 'Short host',
    language: 'tr',
    target: 1000,
  })
  await expect
    .poll(() => host.frames[0]?.room, { timeout: 1000 })
    .toMatch(/^[a-z0-9]{6}$/)
  const room = host.frames[0].room
  const guest = await connect()
  guest.send({ type: 'join', room, name: 'Guest' })
  await expect.poll(() => guest.frames.at(-1)?.state?.players.length).toBe(2)
  const duplicate = await connect()
  duplicate.send({
    type: 'create',
    room,
    name: 'Duplicate',
    language: 'en',
    target: 100,
  })
  await expect.poll(() => duplicate.frames[0]?.code).toBe('unavailable')
  expect(host.frames.at(-1)?.state?.language).toBe('tr')
  expect(host.frames.at(-1)?.state?.players.length).toBe(2)
})
it('isolates lobbies, hides words, rejects guest starts, synchronizes ink and blocks foreign origins', async () => {
  const server = createServer()
  const relay = attachDrawingRelay(server, {
    origins: ['http://test.local'],
    choose: () => 'cat',
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('address')
  const sockets: WebSocket[] = []
  cleanup.push(async () => {
    sockets.forEach((s) => s.terminate())
    await relay.close()
    await new Promise<void>((r) => server.close(() => r()))
  })
  const connect = async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${address.port}/ws/drawing`, {
      origin: 'http://test.local',
    })
    sockets.push(ws)
    const frames: { type: string; state?: DrawingState }[] = []
    ws.on('message', (data) =>
      frames.push(
        JSON.parse(
          (Array.isArray(data)
            ? Buffer.concat(data)
            : Buffer.isBuffer(data)
              ? data
              : Buffer.from(data)
          ).toString('utf8'),
        ) as { type: string; state?: DrawingState },
      ),
    )
    await once(ws, 'open')
    return { ws, frames, send: (v: object) => ws.send(JSON.stringify(v)) }
  }
  const a = await connect(),
    b = await connect(),
    c = await connect()
  a.send({
    type: 'create',
    room: 'a'.repeat(32),
    name: 'Host',
    language: 'en',
    target: 100,
  })
  await expect.poll(() => a.frames.some((f) => f.type === 'state')).toBe(true)
  b.send({ type: 'join', room: 'a'.repeat(32), name: 'Guest' })
  c.send({
    type: 'create',
    room: 'c'.repeat(32),
    name: 'Other',
    language: 'en',
    target: 100,
  })
  await expect.poll(() => a.frames.at(-1)?.state?.players.length).toBe(2)
  b.send({ type: 'start' })
  await new Promise((r) => setTimeout(r, 30))
  expect(a.frames.at(-1)?.state?.phase).toBe('lobby')
  a.send({ type: 'start' })
  await expect.poll(() => a.frames.at(-1)?.state?.phase).toBe('choosing')
  expect(a.frames.at(-1)?.state?.choices).toHaveLength(3)
  expect(b.frames.at(-1)?.state?.choices).toEqual([])
  a.send({ type: 'select', word: 'cat', round: 1 })
  await expect.poll(() => b.frames.at(-1)?.state?.phase).toBe('drawing')
  expect(b.frames.at(-1)?.state?.word).toBeNull()
  expect(a.frames.at(-1)?.state?.word).toBe('cat')
  a.send({
    type: 'stroke',
    round: 1,
    stroke: {
      color: '#222222',
      size: 4,
      points: [
        [0, 0],
        [1, 1],
      ],
    },
  })
  await expect.poll(() => b.frames.some((f) => f.type === 'stroke')).toBe(true)
  expect(c.frames.some((f) => f.type === 'stroke')).toBe(false)
  a.send({
    type: 'fill',
    round: 999,
    fill: { color: '#4d9b73', point: [0.5, 0.5] },
  })
  b.send({
    type: 'fill',
    round: 1,
    fill: { color: '#4d9b73', point: [0.5, 0.5] },
  })
  await new Promise((resolve) => setTimeout(resolve, 30))
  expect(b.frames.some((f) => f.type === 'fill')).toBe(false)
  a.send({
    type: 'fill',
    round: 1,
    fill: { color: '#4d9b73', point: [0.5, 0.5] },
  })
  await expect.poll(() => b.frames.some((f) => f.type === 'fill')).toBe(true)
  expect(c.frames.some((f) => f.type === 'fill')).toBe(false)
  a.send({ type: 'undo', round: 999 })
  b.send({ type: 'undo', round: 1 })
  await new Promise((resolve) => setTimeout(resolve, 30))
  expect(b.frames.some((f) => f.type === 'board')).toBe(false)
  a.send({ type: 'undo', round: 1 })
  await expect.poll(() => b.frames.some((f) => f.type === 'board')).toBe(true)
  expect(c.frames.some((f) => f.type === 'board')).toBe(false)
  b.send({ type: 'guess', text: 'cat', round: 1 })
  await expect.poll(() => b.frames.at(-1)?.state?.phase).toBe('finished')
  const foreign = new WebSocket(`ws://127.0.0.1:${address.port}/ws/drawing`, {
    origin: 'http://evil.local',
  })
  sockets.push(foreign)
  const [error] = (await once(foreign, 'error')) as [Error]
  expect(String(error)).toContain('403')
})
