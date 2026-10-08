// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { Buffer } from 'node:buffer'
import WebSocket from 'ws'
import { expect, it, vi } from 'vitest'
import { attachDrawingRelay } from './drawingRelay.ts'
import type { DrawingState } from './drawingGame.ts'

it('validates help commands and synchronizes only the hinted letter, penalty and awards', async () => {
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
  const clock = vi.spyOn(Date, 'now')
  const connect = async () => {
    const socket = new WebSocket(`ws://127.0.0.1:${address.port}/ws/drawing`, {
      origin: 'http://test.local',
    })
    sockets.push(socket)
    const frames: { type: string; room?: string; state?: DrawingState }[] = []
    socket.on('message', (data) =>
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
    await once(socket, 'open')
    return {
      frames,
      send: (value: object) => socket.send(JSON.stringify(value)),
      state: () => frames.at(-1)?.state,
    }
  }
  try {
    const a = await connect(),
      b = await connect(),
      c = await connect()
    a.send({ type: 'create', name: 'Drawer', language: 'en', target: 1000 })
    await expect.poll(() => a.frames[0]?.room).toBeTruthy()
    const room = a.frames[0].room
    b.send({ type: 'join', name: 'Early', room })
    c.send({ type: 'join', name: 'Later', room })
    await expect.poll(() => a.state()?.players.length).toBe(3)
    a.send({ type: 'start' })
    await expect.poll(() => a.state()?.phase).toBe('choosing')
    a.send({ type: 'select', word: 'cat', round: 1 })
    await expect.poll(() => b.state()?.phase).toBe('drawing')
    // A start frame is a barrier: valid rejected help must not disconnect the client.
    a.send({ type: 'help', round: 1 })
    a.send({ type: 'start' })
    b.send({ type: 'guess', text: 'cat', round: 1 })
    await expect.poll(() => b.state()?.players[1].score).toBe(100)
    expect(b.state()?.helpUsed).toBe(false)
    clock.mockReturnValue(a.state()!.helpAvailableAt)
    const before = a.frames.length
    c.send({ type: 'help', round: 1 })
    a.send({ type: 'help', round: 999 })
    a.send({ type: 'help' })
    // A valid wrong guess provides a state barrier after the rejected requests.
    c.send({ type: 'guess', text: 'wrong', round: 1 })
    await expect.poll(() => a.frames.length).toBeGreaterThan(before)
    expect(a.state()?.helpUsed).toBe(false)
    a.send({ type: 'help', round: 1 })
    await expect.poll(() => c.state()?.helpUsed).toBe(true)
    expect(c.state()?.word).toBeNull()
    expect(c.state()?.hint.replaceAll(' ', '').match(/[cat]/g)).toHaveLength(1)
    expect(a.state()?.hint).toBe(c.state()?.hint)
    expect(c.state()?.players.map((p) => p.score)).toEqual([20, 80, 0])
    const late = await connect()
    late.send({ type: 'join', name: 'Spectator', room })
    await expect.poll(() => late.state()?.helpUsed).toBe(true)
    expect(late.state()?.hint).toBe(c.state()?.hint)
    expect(late.state()?.word).toBeNull()
    a.send({ type: 'help', round: 1 })
    clock.mockReturnValue(a.state()!.helpAvailableAt + 1000)
    c.send({ type: 'guess', text: 'cat', round: 1 })
    await expect.poll(() => b.state()?.phase).toBe('reveal')
    expect(b.state()?.players.map((p) => p.score)).toEqual([40, 80, 64, 0])
  } finally {
    clock.mockRestore()
    sockets.forEach((socket) => socket.terminate())
    await relay.close()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
})
