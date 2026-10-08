// @vitest-environment node
import { createServer } from 'node:http'
import { once } from 'node:events'
import { Buffer } from 'node:buffer'
import WebSocket from 'ws'
import { afterEach, expect, it, vi } from 'vitest'
import { attachHangmanRelay } from './hangmanRelay.ts'
import type { HangmanFrame } from '../src/shared/hangman.ts'
const cleanup: (() => Promise<void>)[] = []
afterEach(async () => {
  for (const close of cleanup.splice(0)) await close()
  vi.restoreAllMocks()
  vi.useRealTimers()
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

it.each(['null', 'false', '42', '"text"', '{broken'])(
  'closes malformed frame %s',
  async (frame) => {
    const { connect } = await setup()
    const client = await connect()
    const closed = once(client.ws, 'close')
    client.ws.send(frame)
    expect((await closed)[0]).toBe(1008)
  },
)
it.each(['binary', 'oversized'] as const)(
  'closes %s frames before creating a room',
  async (kind) => {
    const { connect, roomCount } = await setup()
    const client = await connect()
    const closed = once(client.ws, 'close')
    client.ws.send(kind === 'binary' ? Buffer.from('{}') : 'A'.repeat(2049))
    expect((await closed)[0]).toBe(kind === 'binary' ? 1008 : 1009)
    expect(roomCount()).toBe(0)
  },
)
it.each([
  { type: 'create', name: 'A', language: 'de' },
  { type: 'create', name: 1, language: 'en' },
  { type: 'create', name: ' ', language: 'en' },
  { type: 'join', name: 'A', room: 'UPPER123' },
  { type: 'join', name: 'A', room: 12345678 },
  { type: 'start' },
])('rejects invalid entry $type without room allocation', async (frame) => {
  const { connect, roomCount } = await setup()
  const client = await connect()
  client.send(frame)
  await expect.poll(() => client.error?.code).toBe('invalid')
  expect(roomCount()).toBe(0)
  expect(client.state).toBeUndefined()
})
it('bounds a room at eight and ignores forged identity and scores', async () => {
  const { connect } = await setup()
  const host = await connect()
  host.send({
    type: 'create',
    name: 'Host',
    language: 'en',
    id: 'forged',
    points: 99999,
  })
  await expect.poll(() => host.state?.room).toBeTruthy()
  expect(host.state!.you).not.toBe('forged')
  expect(host.state!.state.players[0].points).toBe(100)
  for (let i = 1; i < 8; i++) {
    const player = await connect()
    player.send({ type: 'join', name: `Player ${i}`, room: host.state!.room })
    await expect.poll(() => host.state?.state.players.length).toBe(i + 1)
  }
  const overflow = await connect()
  overflow.send({ type: 'join', name: 'Ninth', room: host.state!.room })
  await expect.poll(() => overflow.error?.code).toBe('full')
  expect(host.state!.state.players).toHaveLength(8)
  expect(overflow.state).toBeUndefined()
})
it('validates action fields, preserves state on rejection and binds actions to the socket identity', async () => {
  const { connect } = await setup()
  const host = await connect(),
    guest = await connect()
  host.send({ type: 'create', name: 'Host', language: 'en' })
  await expect.poll(() => host.state?.room).toBeTruthy()
  guest.send({ type: 'join', name: 'Guest', room: host.state!.room })
  await expect.poll(() => guest.state?.state.players.length).toBe(2)
  host.send({ type: 'start' })
  await expect.poll(() => host.state?.state.phase).toBe('choosing')
  const revision = { round: host.state!.state.round, turn: 0 }
  const before = host.state!.state
  const invalid = [
    { type: 'select', index: 0, turn: 0 },
    { type: 'select', index: 0, ...revision, round: 1.5 },
    {
      type: 'select',
      index: 0,
      ...revision,
      turn: Number.MAX_SAFE_INTEGER + 1,
    },
    { type: 'select', index: '0', ...revision },
    { type: 'letter', letter: 1, ...revision },
    { type: 'letter', letter: 'ABCDE', ...revision },
    { type: 'word', text: 1, ...revision },
    { type: 'word', text: 'A'.repeat(81), ...revision },
    { type: 'unknown', ...revision },
  ]
  for (let i = 0; i < invalid.length; i++) {
    host.send(invalid[i])
    await expect
      .poll(() => host.frames.filter((f) => f.type === 'error').length)
      .toBe(i + 1)
    expect(host.error?.code).toBe('invalid')
    expect(host.state!.state).toEqual(before)
  }
  guest.send({
    type: 'select',
    index: 0,
    ...revision,
    id: host.state!.you,
    player: host.state!.you,
  })
  await expect.poll(() => guest.error?.code).toBe('action')
  expect(host.state!.state.phase).toBe('choosing')
  host.send({ type: 'select', index: 0, ...revision })
  await expect.poll(() => guest.state?.state.phase).toBe('guessing')
  guest.send({
    type: 'word',
    text: 'TIGER',
    round: revision.round,
    turn: 1,
    points: 99999,
  })
  await expect.poll(() => host.state?.state.mistakes).toBe(1)
  expect(host.state!.state.players[1].points).toBe(30)
  expect(JSON.stringify(host.state)).not.toContain('TIGER')
})
it('rate-limits chat without losing the room and accepts a message at the exact cooldown boundary', async () => {
  const { connect } = await setup()
  const client = await connect()
  let now = Date.now()
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  client.send({ type: 'create', name: 'A', language: 'en' })
  await expect.poll(() => client.state?.room).toBeTruthy()
  client.send({ type: 'chat', text: 'First' })
  await expect.poll(() => client.state?.state.messages.length).toBe(1)
  now += 499
  client.send({ type: 'chat', text: 'Too early' })
  await expect.poll(() => client.error?.code).toBe('slow')
  expect(client.state!.state.messages).toHaveLength(1)
  now++
  client.send({ type: 'chat', text: 'Second' })
  await expect.poll(() => client.state?.state.messages.length).toBe(2)
  client.send({ type: 'chat', text: 'A'.repeat(401) })
  await expect.poll(() => client.error?.code).toBe('invalid')
  expect(client.state!.state.messages.map((m) => m.text)).toEqual([
    'First',
    'Second',
  ])
})
it('closes traffic over the per-connection frame limit', async () => {
  const { connect } = await setup()
  const client = await connect()
  const closed = once(client.ws, 'close')
  for (let i = 0; i < 61; i++) client.send({ type: 'start' })
  expect((await closed)[0]).toBe(1008)
})
it('expires an inactive lobby and closes its participants', async () => {
  const { connect, roomCount } = await setup()
  const client = await connect()
  let now = Date.now()
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  client.send({ type: 'create', name: 'A', language: 'en' })
  await expect.poll(roomCount).toBe(1)
  const closed = once(client.ws, 'close')
  now += 15 * 60 * 1000 + 1
  expect((await closed)[0]).toBe(1001)
  expect(roomCount()).toBe(0)
})
it('closes connections that do not join within eight seconds', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const { connect, roomCount } = await setup()
  const client = await connect()
  const closed = once(client.ws, 'close')
  vi.advanceTimersByTime(8000)
  vi.useRealTimers()
  expect((await closed)[0]).toBe(1008)
  expect(roomCount()).toBe(0)
})
