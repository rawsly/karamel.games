import { isIP } from 'node:net'
import { randomUUID } from 'node:crypto'
import type { Server } from 'node:http'
import { WebSocket, WebSocketServer } from 'ws'
import { Buffer } from 'node:buffer'

type Options = {
  origins: string[]
  trustProxy?: boolean
  roomLimit?: number
  connectionLimit?: number
  perIpLimit?: number
  heartbeatMs?: number
  joinTimeoutMs?: number
}
type Client = {
  room?: string
  participant: string
  alive: boolean
  messages: number
  window: number
  seen: Set<string>
  timer: ReturnType<typeof setTimeout>
  ip: string
}

export function attachEnigmaRelay(server: Server, options: Options) {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 8192,
    perMessageDeflate: false,
  })
  const clients = new Map<WebSocket, Client>()
  const rooms = new Map<string, Set<WebSocket>>()
  const attempts = new Map<string, { count: number; window: number }>()
  function send(socket: WebSocket, frame: object) {
    if (socket.readyState !== WebSocket.OPEN) return
    if (socket.bufferedAmount > 65536) {
      socket.terminate()
      return
    }
    socket.send(JSON.stringify(frame))
  }
  function presence(room: string) {
    const members = rooms.get(room)
    if (members)
      for (const socket of members)
        send(socket, { type: 'presence', count: members.size })
  }
  function clientAddress(request: import('node:http').IncomingMessage) {
    const forwarded = request.headers['x-forwarded-for']
    const candidate =
      typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : ''
    return options.trustProxy && isIP(candidate)
      ? candidate
      : (request.socket.remoteAddress ?? 'unknown')
  }
  function handleUpgrade(
    request: import('node:http').IncomingMessage,
    socket: import('node:stream').Duplex,
    head: Buffer,
  ) {
    if (request.url !== '/ws/enigma') return
    const ip = clientAddress(request)
    const now = Date.now()
    for (const [key, value] of attempts)
      if (now - value.window > 60000) attempts.delete(key)
    if (!attempts.has(ip) && attempts.size >= 4096) {
      socket.end(
        'HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n',
      )
      return
    }
    const entry = attempts.get(ip) ?? { count: 0, window: now }
    entry.count++
    attempts.set(ip, entry)
    const sameIp = [...clients.values()].filter((c) => c.ip === ip).length
    if (
      !options.origins.includes(request.headers.origin ?? '') ||
      clients.size >= (options.connectionLimit ?? 256) ||
      sameIp >= (options.perIpLimit ?? 16) ||
      entry.count > 60 ||
      attempts.size > 4096
    ) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
      return
    }
    wss.handleUpgrade(request, socket, head, (ws) =>
      wss.emit('connection', ws, request),
    )
  }
  server.on('upgrade', handleUpgrade)
  wss.on('connection', (socket, request) => {
    const timer = setTimeout(
      () => socket.close(1008, 'Join required'),
      options.joinTimeoutMs ?? 5000,
    )
    const client: Client = {
      participant: randomUUID(),
      alive: true,
      messages: 0,
      window: Date.now(),
      seen: new Set(),
      timer,
      ip: clientAddress(request),
    }
    clients.set(socket, client)
    socket.on('error', () => {
      /* Never log frames, room IDs or addresses. */
    })
    socket.on('pong', () => {
      client.alive = true
    })
    socket.on('close', () => {
      clearTimeout(timer)
      clients.delete(socket)
      if (client.room) {
        const members = rooms.get(client.room)
        members?.delete(socket)
        if (!members?.size) rooms.delete(client.room)
        else presence(client.room)
      }
    })
    socket.on('message', (data, binary) => {
      if (socket.readyState !== WebSocket.OPEN) return
      const now = Date.now()
      if (now - client.window >= 10000) {
        client.window = now
        client.messages = 0
      }
      if (++client.messages > 20) {
        socket.close(1008, 'Rate limit')
        return
      }
      let frame: unknown
      try {
        frame = JSON.parse(
          (Array.isArray(data)
            ? Buffer.concat(data)
            : Buffer.isBuffer(data)
              ? data
              : Buffer.from(data)
          ).toString('utf8'),
        )
      } catch {
        socket.close(1008, 'Invalid frame')
        return
      }
      if (
        binary ||
        !frame ||
        typeof frame !== 'object' ||
        Array.isArray(frame)
      ) {
        socket.close(1008, 'Invalid frame')
        return
      }
      const value = frame as Record<string, unknown>
      if (
        value.type === 'join' &&
        !client.room &&
        typeof value.room === 'string' &&
        /^[a-f0-9]{64}$/.test(value.room) &&
        Object.keys(value).length === 2
      ) {
        const members = rooms.get(value.room) ?? new Set<WebSocket>()
        if (members.size >= (options.roomLimit ?? 32)) {
          send(socket, { type: 'error', code: 'room-full' })
          socket.close(1008, 'Room full')
          return
        }
        clearTimeout(timer)
        client.room = value.room
        rooms.set(value.room, members)
        members.add(socket)
        send(socket, {
          type: 'joined',
          participant: client.participant,
          count: members.size,
        })
        presence(value.room)
        return
      }
      if (
        value.type === 'message' &&
        client.room &&
        typeof value.id === 'string' &&
        /^[A-Za-z0-9-]{1,64}$/.test(value.id) &&
        typeof value.ciphertext === 'string' &&
        value.ciphertext.length > 0 &&
        value.ciphertext.length <= 2000 &&
        /^[A-Z\x20-\x40\x5B-\x60\x7B-\x7E\n\r\t]+$/.test(value.ciphertext) &&
        /[A-Z0-9]/.test(value.ciphertext) &&
        Object.keys(value).length === 3
      ) {
        if (client.seen.has(value.id)) return
        client.seen.add(value.id)
        if (client.seen.size > 64)
          client.seen.delete(client.seen.values().next().value!)
        const outgoing = {
          type: 'message',
          id: value.id,
          sender: client.participant,
          ciphertext: value.ciphertext,
        }
        for (const member of rooms.get(client.room) ?? [])
          send(member, outgoing)
        return
      }
      socket.close(1008, 'Invalid frame')
    })
  })
  const heartbeat = setInterval(() => {
    for (const [socket, client] of clients) {
      if (!client.alive) socket.terminate()
      else {
        client.alive = false
        socket.ping()
      }
    }
    const now = Date.now()
    for (const [ip, value] of attempts)
      if (now - value.window > 60000) attempts.delete(ip)
  }, options.heartbeatMs ?? 30000)
  heartbeat.unref()
  return {
    close: async () => {
      clearInterval(heartbeat)
      server.off('upgrade', handleUpgrade)
      for (const [socket, client] of clients) {
        clearTimeout(client.timer)
        socket.terminate()
      }
      await new Promise<void>((resolve) => wss.close(() => resolve()))
      rooms.clear()
      clients.clear()
      attempts.clear()
    },
  }
}
