// @vitest-environment node
import { createServer, type Server } from 'node:http'
import { once } from 'node:events'
import WebSocket from 'ws'
import { afterEach, expect, it } from 'vitest'
import { attachEnigmaRelay } from './enigmaRelay.ts'

const cleanup: (() => Promise<void>)[] = []
afterEach(async () => {
  for (const close of cleanup.splice(0)) await close()
})
async function fixture(options = {}) {
  const server: Server = createServer()
  const relay = attachEnigmaRelay(server, {
    origins: ['http://test.local'],
    ...options,
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('address')
  const sockets: WebSocket[] = []
  cleanup.push(async () => {
    for (const socket of sockets) socket.terminate()
    await relay.close()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  })
  return (origin = 'http://test.local') => {
    const socket = new WebSocket(`ws://127.0.0.1:${address.port}/ws/enigma`, {
      origin,
    })
    sockets.push(socket)
    return socket
  }
}
function inbox(socket: WebSocket) {
  const frames: Record<string, unknown>[] = []
  socket.on('message', (data) =>
    frames.push(
      JSON.parse(
        (Array.isArray(data)
          ? Buffer.concat(data)
          : Buffer.isBuffer(data)
            ? data
            : Buffer.from(data)
        ).toString('utf8'),
      ) as Record<string, unknown>,
    ),
  )
  return frames
}
const room = 'a'.repeat(64)

it('relays ciphertext only between matching rooms and updates presence on leave', async () => {
  const connect = await fixture()
  const a = connect(),
    b = connect(),
    c = connect()
  const ia = inbox(a),
    ib = inbox(b),
    ic = inbox(c)
  await Promise.all([a, b, c].map((s) => once(s, 'open')))
  a.send(JSON.stringify({ type: 'join', room }))
  b.send(JSON.stringify({ type: 'join', room }))
  c.send(JSON.stringify({ type: 'join', room: 'b'.repeat(64) }))
  await expect
    .poll(() => ib.some((f) => f.type === 'presence' && f.count === 2))
    .toBe(true)
  a.send(JSON.stringify({ type: 'message', id: 'msg-1', ciphertext: 'BDZGO' }))
  await expect.poll(() => ib.some((f) => f.type === 'message')).toBe(true)
  expect(ib.find((f) => f.type === 'message')?.ciphertext).toBe('BDZGO')
  expect(ic.some((f) => f.type === 'message')).toBe(false)
  expect(ia.find((f) => f.type === 'joined')?.participant).toBeTruthy()
  a.close()
  await expect
    .poll(() => ib.at(-1))
    .toMatchObject({ type: 'presence', count: 1 })
})

it('rejects invalid origins, unjoined messages and malformed room identifiers', async () => {
  const connect = await fixture()
  const bad = connect('https://other.example')
  await expect(once(bad, 'open')).rejects.toThrow()
  const a = connect()
  await once(a, 'open')
  a.send(JSON.stringify({ type: 'message', id: 'a', ciphertext: 'ABC' }))
  const code: unknown = (await once(a, 'close'))[0]
  expect(code).toBe(1008)
  const b = connect()
  await once(b, 'open')
  b.send(JSON.stringify({ type: 'join', room: 'raw-settings' }))
  expect((await once(b, 'close'))[0]).toBe(1008)
})

it('bounds room membership and rejects oversized and invalid message frames', async () => {
  const connect = await fixture({ roomLimit: 1 })
  const a = connect(),
    b = connect()
  const ib = inbox(b)
  await Promise.all([a, b].map((s) => once(s, 'open')))
  a.send(JSON.stringify({ type: 'join', room }))
  await new Promise((resolve) => setTimeout(resolve, 20))
  b.send(JSON.stringify({ type: 'join', room }))
  await expect
    .poll(() => ib.at(-1))
    .toMatchObject({ type: 'error', code: 'room-full' })
  a.send(
    JSON.stringify({ type: 'message', id: 'x', ciphertext: 'a'.repeat(2001) }),
  )
  expect((await once(a, 'close'))[0]).toBe(1008)
})

it('rejects cross-room switching and duplicate delivery', async () => {
  const connect = await fixture()
  const a = connect(),
    b = connect()
  const received = inbox(b)
  await Promise.all([a, b].map((s) => once(s, 'open')))
  for (const s of [a, b]) s.send(JSON.stringify({ type: 'join', room }))
  await expect
    .poll(() => received.some((f) => f.type === 'presence' && f.count === 2))
    .toBe(true)
  const frame = JSON.stringify({
    type: 'message',
    id: 'same',
    ciphertext: 'ABC',
  })
  a.send(frame)
  a.send(frame)
  await expect
    .poll(() => received.filter((f) => f.type === 'message').length)
    .toBe(1)
  a.send(JSON.stringify({ type: 'join', room: 'b'.repeat(64) }))
  expect((await once(a, 'close'))[0]).toBe(1008)
  expect(received.filter((f) => f.type === 'message')).toHaveLength(1)
})

it('closes idle unjoined sockets and rate-limits excessive transmissions', async () => {
  const connect = await fixture({ joinTimeoutMs: 80 })
  const idle = connect()
  await once(idle, 'open')
  expect((await once(idle, 'close'))[0]).toBe(1008)
  const noisy = connect()
  await once(noisy, 'open')
  noisy.send(JSON.stringify({ type: 'join', room }))
  for (let i = 0; i < 25; i++)
    noisy.send(
      JSON.stringify({ type: 'message', id: `msg-${i}`, ciphertext: 'ABC' }),
    )
  expect((await once(noisy, 'close'))[0]).toBe(1008)
})

it('rejects plaintext-shaped invalid ciphertext and binary frames', async () => {
  const connect = await fixture()
  for (const data of [
    JSON.stringify({ type: 'message', id: 'id', ciphertext: 'hello' }),
    Buffer.from('ABC'),
  ]) {
    const s = connect()
    await once(s, 'open')
    s.send(JSON.stringify({ type: 'join', room }))
    s.send(data)
    expect((await once(s, 'close'))[0]).toBe(1008)
  }
})

it('uses forwarded client addresses only with explicit trusted-proxy mode', async () => {
  const server = createServer()
  const relay = attachEnigmaRelay(server, {
    origins: ['http://test.local'],
    perIpLimit: 1,
    trustProxy: true,
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('address')
  const sockets: WebSocket[] = []
  cleanup.push(async () => {
    sockets.forEach((s) => s.terminate())
    await relay.close()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  })
  for (const ip of ['192.0.2.1', '192.0.2.2']) {
    const s = new WebSocket(`ws://127.0.0.1:${address.port}/ws/enigma`, {
      origin: 'http://test.local',
      headers: { 'x-forwarded-for': ip },
    })
    sockets.push(s)
    await once(s, 'open')
  }
})
