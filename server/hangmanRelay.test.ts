// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { Buffer } from 'node:buffer'
import WebSocket from 'ws'
import { afterEach, expect, it } from 'vitest'
import { attachHangmanRelay } from './hangmanRelay.ts'
import type { HangmanFrame } from '../src/shared/hangman.ts'
const cleanup: (() => Promise<void>)[] = []
afterEach(async () => {
  for (const close of cleanup.splice(0)) await close()
})
async function setup() {
  const server = createServer()
  const relay = attachHangmanRelay(server, {
    origins: ['http://test.local'],
    offers: () => [
      { word: 'GIRAFFE', category: 'Animals', points: 140, perLetter: 20 },
      { word: 'CAT', category: 'Animals', points: 60, perLetter: 20 },
      { word: 'FOREST', category: 'Nature', points: 120, perLetter: 20 },
    ],
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('address')
  const sockets: WebSocket[] = []
  cleanup.push(async () => {
    sockets.forEach((s) => s.terminate())
    await relay.close()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  })
  const connect = async (origin = 'http://test.local') => {
    const ws = new WebSocket(`ws://127.0.0.1:${address.port}/ws/hangman`, {
      origin,
    })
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
      frames,
      send: (value: object) => ws.send(JSON.stringify(value)),
      get state() {
        return frames.filter((f) => f.type === 'state').at(-1)
      },
      get error() {
        return frames.filter((f) => f.type === 'error').at(-1)
      },
    }
  }
  return { connect, roomCount: () => relay.roomCount }
}
it('isolates rooms, personalizes secrets, enforces turn revisions and settles a whole-word win', async () => {
  const { connect } = await setup()
  const a = await connect(),
    b = await connect(),
    c = await connect()
  a.send({ type: 'create', name: 'Chooser', language: 'en' })
  c.send({ type: 'create', name: 'Other room', language: 'tr' })
  await expect.poll(() => a.state?.room).toMatch(/^[a-z0-9]{8}$/)
  b.send({ type: 'join', name: 'Guesser', room: a.state!.room })
  await expect.poll(() => a.state?.state.players.length).toBe(2)
  b.send({ type: 'start' })
  await expect.poll(() => b.error?.code).toBe('action')
  a.send({ type: 'start' })
  await expect.poll(() => a.state?.state.phase).toBe('choosing')
  expect(a.state!.state.choices).toHaveLength(3)
  expect(b.state!.state.choices).toEqual([])
  const round = a.state!.state.round
  a.send({ type: 'select', index: 0, round, turn: 0 })
  await expect.poll(() => b.state?.state.phase).toBe('guessing')
  expect(JSON.stringify(b.state)).not.toContain('GIRAFFE')
  expect(a.state!.state.secret).toBe('GIRAFFE')
  a.send({ type: 'letter', letter: 'F', round, turn: 1 })
  await expect.poll(() => a.error?.code).toBe('action')
  b.send({ type: 'letter', letter: 'F', round, turn: 1 })
  await expect.poll(() => b.state?.state.turn).toBe(2)
  expect(b.state!.state.players[1].found).toBe(2)
  b.send({ type: 'letter', letter: 'G', round, turn: 1 })
  await expect
    .poll(() => b.frames.filter((f) => f.type === 'error').length)
    .toBe(2)
  expect(b.state!.state.turn).toBe(2)
  b.send({ type: 'word', text: 'giraffe', round, turn: 2, points: 99999 })
  await expect.poll(() => a.state?.state.phase).toBe('reveal')
  expect(a.state!.state.result?.word).toBe('GIRAFFE')
  expect(c.state!.state.players).toHaveLength(1)
  expect(c.state!.state.language).toBe('tr')
})
it('broadcasts bounded escaped chat only within a room and rejects active-match joins', async () => {
  const { connect } = await setup()
  const a = await connect(),
    b = await connect(),
    c = await connect()
  a.send({ type: 'create', name: 'A', language: 'en' })
  await expect.poll(() => a.state?.room).toBeTruthy()
  b.send({ type: 'join', name: 'B', room: a.state!.room })
  await expect.poll(() => a.state?.state.players.length).toBe(2)
  b.send({ type: 'chat', text: '<script>hello</script>' })
  await expect.poll(() => a.state?.state.messages.length).toBe(1)
  expect(a.state!.state.messages[0].text).toBe('<script>hello</script>')
  a.send({ type: 'start' })
  await expect.poll(() => a.state?.state.phase).toBe('choosing')
  c.send({ type: 'join', name: 'Late', room: a.state!.room })
  await expect.poll(() => c.error?.code).toBe('playing')
  b.ws.close()
  await expect.poll(() => a.state?.state.phase).toBe('lobby')
  expect(a.state!.state.cancelled).toBe(true)
})
it('rejects foreign origins, malformed frames and invalid nicknames', async () => {
  const { connect } = await setup()
  await expect(connect('http://foreign.local')).rejects.toThrow()
  const a = await connect()
  const closed = once(a.ws, 'close')
  a.ws.send('[]')
  await closed
  const b = await connect()
  b.send({ type: 'create', language: 'en', name: 'bad\nname' })
  await expect.poll(() => b.error?.code).toBe('invalid')
})
it('returns a missing-room error and deletes empty rooms', async () => {
  const { connect, roomCount } = await setup()
  const a = await connect(),
    b = await connect()
  a.send({ type: 'create', language: 'en', name: 'A' })
  await expect.poll(() => a.state?.room).toBeTruthy()
  const room = a.state!.room
  const closed = once(a.ws, 'close')
  a.ws.close()
  await closed
  await expect.poll(roomCount).toBe(0)
  b.send({ type: 'join', room, name: 'B' })
  await expect.poll(() => b.error?.code).toBe('missing')
})
