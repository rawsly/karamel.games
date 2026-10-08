import { randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import type { Server, IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'
import { Buffer } from 'node:buffer'
import { WebSocket, WebSocketServer } from 'ws'
import { DrawingGame } from './drawingGame.ts'
import { allocateDrawingRoomId } from './drawingRoomId.ts'
import {
  DEFAULT_ROOM_SETTINGS,
  isCategory,
  isDrawingRoomId,
  type PublicDrawingRoom,
} from './drawingSettings.ts'

type Options = {
  origins: string[]
  trustProxy?: boolean
  choose?: () => string
}
export function attachDrawingRelay(server: Server, options: Options) {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 8192,
    perMessageDeflate: false,
  })
  const rooms = new Map<string, DrawingGame>()
  const clients = new Map<
    WebSocket,
    {
      id: string
      room: string
      ip: string
      alive: boolean
      count: number
      window: number
      guessAt: number
      fillAt: number
      listAt: number
      timer: ReturnType<typeof setTimeout>
    }
  >()
  const attempts = new Map<string, { count: number; at: number }>()
  const ipOf = (request: IncomingMessage) => {
    const forwarded = request.headers['x-forwarded-for']
    const ip =
      typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : ''
    return options.trustProxy && isIP(ip)
      ? ip
      : (request.socket.remoteAddress ?? 'unknown')
  }
  const send = (ws: WebSocket, value: object) => {
    if (ws.readyState !== WebSocket.OPEN) return
    if (ws.bufferedAmount > 1024 * 1024) {
      ws.terminate()
      return
    }
    ws.send(JSON.stringify(value))
  }
  const broadcast = (room: string, value?: object, board = false) => {
    const game = rooms.get(room)
    if (!game) return
    for (const [ws, c] of clients)
      if (c.room === room)
        send(
          ws,
          value ?? {
            type: 'state',
            room,
            you: c.id,
            state: game.view(c.id),
            now: Date.now(),
            ...(board ? { board: game.strokes } : {}),
          },
        )
  }
  function upgrade(request: IncomingMessage, socket: Duplex, head: Buffer) {
    if (request.url !== '/ws/drawing') return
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
      attempt.count > 60 ||
      attempts.size > 4096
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
    const c = {
      id: randomUUID(),
      room: '',
      ip: ipOf(request),
      alive: true,
      count: 0,
      window: Date.now(),
      guessAt: 0,
      fillAt: 0,
      listAt: 0,
      timer: setTimeout(() => ws.close(1008, 'Join required'), 8000),
    }
    clients.set(ws, c)
    ws.on('error', () => {
      /* Do not log nicknames, drawings, guesses or invite identifiers. */
    })
    ws.on('pong', () => (c.alive = true))
    ws.on('close', () => {
      clearTimeout(c.timer)
      clients.delete(ws)
      const game = rooms.get(c.room)
      if (!game) return
      const before = game.view(c.id)
      game.leave(c.id, Date.now())
      if (!game.view('').players.length) rooms.delete(c.room)
      else broadcast(c.room, undefined, before.phase !== game.view('').phase)
    })
    ws.on('message', (data, binary) => {
      const now = Date.now()
      if (now - c.window >= 10000) {
        c.window = now
        c.count = 0
      }
      if (++c.count > 1200 || binary) {
        ws.close(1008, 'Invalid frame or rate limit')
        return
      }
      let v: Record<string, unknown>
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
        v = parsed as Record<string, unknown>
        if (!v || typeof v !== 'object' || Array.isArray(v))
          throw Error('frame')
      } catch {
        ws.close(1008, 'Invalid frame')
        return
      }
      if (v.type === 'list' && !c.room) {
        if (now - c.listAt < 2000) {
          ws.close(1008, 'Rate limit')
          return
        }
        c.listAt = now
        const listings: PublicDrawingRoom[] = []
        for (const [id, game] of rooms) {
          const state = game.view('')
          if (state.visibility === 'public' && state.players.length)
            listings.push({
              room: id,
              host: state.players.find((p) => p.id === state.host)?.name ?? '',
              players: state.players.length,
              maxPlayers: state.maxPlayers,
              target: state.target,
              language: state.language,
              category: state.category,
              playing: !['lobby', 'finished'].includes(state.phase),
            })
        }
        send(ws, { type: 'rooms', rooms: listings })
        return
      }
      if (!c.room && (v.type === 'join' || v.type === 'create')) {
        const automaticId = v.type === 'create' && v.room === undefined
        if (
          (!automaticId && !isDrawingRoomId(v.room)) ||
          typeof v.name !== 'string' ||
          !v.name.trim() ||
          [...v.name.trim()].length > 20 ||
          /[\p{Cc}\p{Cf}]/u.test(v.name)
        ) {
          ws.close(1008, 'Invalid join')
          return
        }
        let room = typeof v.room === 'string' ? v.room : ''
        if (v.type === 'create') {
          const maxPlayers =
            v.maxPlayers === undefined
              ? DEFAULT_ROOM_SETTINGS.maxPlayers
              : v.maxPlayers
          const visibility =
            v.visibility === undefined
              ? DEFAULT_ROOM_SETTINGS.visibility
              : v.visibility
          const category =
            v.category === undefined
              ? DEFAULT_ROOM_SETTINGS.category
              : v.category
          if (
            rooms.has(room) ||
            rooms.size >= 128 ||
            !['en', 'tr'].includes(String(v.language)) ||
            typeof v.target !== 'number' ||
            !Number.isInteger(v.target) ||
            v.target < 100 ||
            v.target > 5000 ||
            v.target % 100 !== 0 ||
            typeof maxPlayers !== 'number' ||
            !Number.isInteger(maxPlayers) ||
            maxPlayers < 2 ||
            maxPlayers > 8 ||
            (visibility !== 'private' && visibility !== 'public') ||
            !isCategory(category)
          ) {
            send(ws, { type: 'error', code: 'unavailable' })
            return
          }
          if (automaticId) room = allocateDrawingRoomId(rooms) ?? ''
          if (!room) {
            send(ws, { type: 'error', code: 'unavailable' })
            return
          }
          rooms.set(
            room,
            new DrawingGame(
              v.language as 'en' | 'tr',
              v.target,
              options.choose,
              { maxPlayers, visibility, category },
            ),
          )
        }
        const game = rooms.get(room)
        if (!game || !game.join(c.id, v.name.trim())) {
          send(ws, { type: 'error', code: game ? 'full' : 'missing' })
          return
        }
        clearTimeout(c.timer)
        c.room = room
        send(ws, {
          type: 'state',
          room,
          you: c.id,
          state: game.view(c.id),
          now,
          board: game.strokes,
        })
        broadcast(c.room)
        return
      }
      const game = rooms.get(c.room)
      if (!game) {
        ws.close(1008, 'Join required')
        return
      }
      if (game.tick(now)) broadcast(c.room, undefined, true)
      const before = game.view(c.id)
      if (
        ['stroke', 'fill', 'guess', 'clear', 'undo', 'select', 'help'].includes(
          String(v.type),
        ) &&
        v.round !== before.round
      )
        return
      if (v.type === 'start') {
        if (game.start(c.id, now)) broadcast(c.room, undefined, true)
      } else if (
        v.type === 'select' &&
        typeof v.word === 'string' &&
        v.word.length <= 80
      ) {
        if (game.select(c.id, v.word, now)) broadcast(c.room)
      } else if (
        v.type === 'guess' &&
        typeof v.text === 'string' &&
        v.text.trim().length > 0 &&
        v.text.length <= 80 &&
        !/[\p{Cc}\p{Cf}]/u.test(v.text)
      ) {
        if (now - c.guessAt < 500) {
          send(ws, { type: 'error', code: 'slow' })
          return
        }
        c.guessAt = now
        if (game.guess(c.id, v.text.trim(), now))
          broadcast(c.room, undefined, before.phase !== game.view(c.id).phase)
      } else if (v.type === 'help') {
        if (game.help(c.id, now)) broadcast(c.room)
      } else if (v.type === 'fill') {
        if (now - c.fillAt < 300) return
        if (game.fill(c.id, v.fill)) {
          c.fillAt = now
          broadcast(c.room, { type: 'fill', fill: game.strokes.at(-1) })
        }
      } else if (v.type === 'stroke') {
        if (game.draw(c.id, v.stroke))
          broadcast(c.room, { type: 'stroke', stroke: game.strokes.at(-1) })
        else send(ws, { type: 'error', code: 'ink' })
      } else if (v.type === 'undo') {
        if (game.undo(c.id))
          broadcast(c.room, { type: 'board', board: game.strokes })
      } else if (v.type === 'clear') {
        if (game.clear(c.id)) broadcast(c.room, { type: 'clear' })
      } else {
        ws.close(1008, 'Invalid frame')
      }
    })
  })
  const ticker = setInterval(() => {
    const now = Date.now()
    for (const [id, game] of rooms)
      if (game.tick(now)) broadcast(id, undefined, true)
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
