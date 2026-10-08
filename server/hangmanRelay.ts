import { randomBytes, randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import type { Server, IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'
import { Buffer } from 'node:buffer'
import { WebSocket, WebSocketServer } from 'ws'
import { HangmanGame } from './hangmanGame.ts'
import {
  isHangmanRoom,
  validHangmanText,
  type HangmanAction,
} from '../src/shared/hangman.ts'
import type { hangmanOffers } from './hangmanWords.ts'
type Options = {
  origins: string[]
  trustProxy?: boolean
  offers?: typeof hangmanOffers
}
export function attachHangmanRelay(server: Server, options: Options) {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 2048,
    perMessageDeflate: false,
  })
  const rooms = new Map<string, { game: HangmanGame; touched: number }>()
  const clients = new Map<
    WebSocket,
    {
      id: string
      room: string
      ip: string
      alive: boolean
      count: number
      window: number
      chatAt: number
      timer: ReturnType<typeof setTimeout>
    }
  >()
  const attempts = new Map<string, { count: number; at: number }>()
  function ipOf(request: IncomingMessage) {
    const forwarded = request.headers['x-forwarded-for']
    const ip =
      typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : ''
    return options.trustProxy && isIP(ip)
      ? ip
      : (request.socket.remoteAddress ?? 'unknown')
  }
  function send(ws: WebSocket, value: object) {
    if (ws.readyState !== WebSocket.OPEN) return
    if (ws.bufferedAmount > 65536) {
      ws.terminate()
      return
    }
    ws.send(JSON.stringify(value))
  }
  function broadcast(room: string) {
    const entry = rooms.get(room)
    if (!entry) return
    for (const [ws, client] of clients)
      if (client.room === room)
        send(ws, {
          type: 'state',
          room,
          you: client.id,
          state: entry.game.view(client.id),
          now: Date.now(),
        })
  }
  function upgrade(request: IncomingMessage, socket: Duplex, head: Buffer) {
    if (request.url !== '/ws/hangman') return
    const now = Date.now(),
      ip = ipOf(request)
    for (const [key, value] of attempts)
      if (now - value.at > 60000) attempts.delete(key)
    if (!attempts.has(ip) && attempts.size >= 4096) {
      socket.end(
        'HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n',
      )
      return
    }
    const attempt = attempts.get(ip) ?? { count: 0, at: now }
    attempt.count++
    attempts.set(ip, attempt)
    if (
      !options.origins.includes(request.headers.origin ?? '') ||
      clients.size >= 256 ||
      [...clients.values()].filter((c) => c.ip === ip).length >= 16 ||
      attempt.count > 60
    ) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
      return
    }
    wss.handleUpgrade(request, socket, head, (ws) =>
      wss.emit('connection', ws, request),
    )
  }
  server.on('upgrade', upgrade)
  wss.on('connection', (ws, request) => {
    const client = {
      id: randomUUID(),
      room: '',
      ip: ipOf(request),
      alive: true,
      count: 0,
      window: Date.now(),
      chatAt: 0,
      timer: setTimeout(() => ws.close(1008, 'Join required'), 8000),
    }
    clients.set(ws, client)
    ws.on('error', () => {
      /* Never log participant names, invite IDs, chat, guesses or words. */
    })
    ws.on('pong', () => {
      client.alive = true
    })
    ws.on('close', () => {
      clearTimeout(client.timer)
      clients.delete(ws)
      const entry = rooms.get(client.room)
      if (!entry) return
      entry.game.leave(client.id)
      if (!entry.game.view('').players.length) rooms.delete(client.room)
      else {
        entry.touched = Date.now()
        broadcast(client.room)
      }
    })
    ws.on('message', (data, binary) => {
      const now = Date.now()
      if (now - client.window >= 10000) {
        client.window = now
        client.count = 0
      }
      if (++client.count > 60 || binary) {
        ws.close(1008, 'Invalid frame or rate limit')
        return
      }
      let value: Record<string, unknown>
      try {
        const parsed: unknown = JSON.parse(
          (Array.isArray(data)
            ? Buffer.concat(data)
            : Buffer.isBuffer(data)
              ? data
              : Buffer.from(data)
          ).toString('utf8'),
        )
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
          throw Error('frame')
        value = parsed as Record<string, unknown>
      } catch {
        ws.close(1008, 'Invalid frame')
        return
      }
      const error = (code: string) => send(ws, { type: 'error', code })
      if (!client.room && (value.type === 'create' || value.type === 'join')) {
        if (
          typeof value.name !== 'string' ||
          !validHangmanText(value.name, 20)
        ) {
          error('invalid')
          return
        }
        let room = ''
        if (value.type === 'create') {
          if (rooms.size >= 128) {
            error('unavailable')
            return
          }
          if (value.language !== 'en' && value.language !== 'tr') {
            error('invalid')
            return
          }
          for (let i = 0; i < 10; i++) {
            const candidate = randomBytes(4).toString('hex')
            if (!rooms.has(candidate)) {
              room = candidate
              break
            }
          }
          if (!room) {
            error('unavailable')
            return
          }
          rooms.set(room, {
            game: new HangmanGame(value.language, options.offers),
            touched: now,
          })
        } else {
          if (!isHangmanRoom(value.room)) {
            error('invalid')
            return
          }
          room = value.room
          const entry = rooms.get(room)
          if (!entry) {
            error('missing')
            return
          }
          const state = entry.game.view('')
          if (!['lobby', 'finished'].includes(state.phase)) {
            error('playing')
            return
          }
          if (state.players.length >= 8) {
            error('full')
            return
          }
        }
        const entry = rooms.get(room)!
        if (!entry.game.join(client.id, value.name)) {
          error('invalid')
          return
        }
        client.room = room
        entry.touched = now
        clearTimeout(client.timer)
        broadcast(room)
        return
      }
      const entry = rooms.get(client.room)
      if (!entry) {
        error('invalid')
        return
      }
      let changed: boolean
      if (value.type === 'start') changed = entry.game.start(client.id, now)
      else if (value.type === 'chat') {
        if (typeof value.text !== 'string' || value.text.length > 400) {
          error('invalid')
          return
        }
        if (now - client.chatAt < 500) {
          error('slow')
          return
        }
        changed = entry.game.chat(client.id, value.text)
        if (changed) client.chatAt = now
      } else {
        if (
          !Number.isSafeInteger(value.round) ||
          !Number.isSafeInteger(value.turn)
        ) {
          error('invalid')
          return
        }
        const revision = {
          round: value.round as number,
          turn: value.turn as number,
        }
        let action: HangmanAction
        if (value.type === 'select' && Number.isInteger(value.index))
          action = { type: 'select', index: value.index as number, ...revision }
        else if (
          value.type === 'letter' &&
          typeof value.letter === 'string' &&
          value.letter.length <= 4
        )
          action = { type: 'letter', letter: value.letter, ...revision }
        else if (
          value.type === 'word' &&
          typeof value.text === 'string' &&
          value.text.length <= 80
        )
          action = { type: 'word', text: value.text, ...revision }
        else if (value.type === 'next') action = { type: 'next', ...revision }
        else {
          error('invalid')
          return
        }
        changed = entry.game.act(client.id, action, now)
      }
      if (changed) {
        entry.touched = now
        broadcast(client.room)
      } else error('action')
    })
  })
  const ticker = setInterval(() => {
    const now = Date.now()
    for (const [id, entry] of rooms) {
      if (
        now - entry.touched > 15 * 60 * 1000 &&
        ['lobby', 'finished'].includes(entry.game.view('').phase)
      ) {
        for (const [ws, c] of clients)
          if (c.room === id) ws.close(1001, 'Room expired')
        rooms.delete(id)
      } else if (entry.game.tick(now)) {
        entry.touched = now
        broadcast(id)
      }
    }
  }, 250)
  const heartbeat = setInterval(() => {
    for (const [ws, c] of clients) {
      if (!c.alive) ws.terminate()
      else {
        c.alive = false
        ws.ping()
      }
    }
  }, 30000)
  return {
    get roomCount() {
      return rooms.size
    },
    close: async () => {
      clearInterval(ticker)
      clearInterval(heartbeat)
      server.off('upgrade', upgrade)
      for (const [ws, c] of clients) {
        clearTimeout(c.timer)
        ws.terminate()
      }
      await new Promise<void>((resolve) => wss.close(() => resolve()))
    },
  }
}
