import type { Setup } from './enigma'
import { transformMessage } from './enigma'
import { roomIdentifier } from './machineSettings'

export type RoomMessage = {
  id: string
  sender: string
  text: string
  ciphertext: string
  mine: boolean
}
export type RoomState = {
  status: 'connecting' | 'connected' | 'disconnected' | 'failed' | 'full'
  participant: string
  count: number
  messages: RoomMessage[]
  pending: boolean
}
export const emptyRoom: RoomState = {
  status: 'disconnected',
  participant: '',
  count: 0,
  messages: [],
  pending: false,
}

export class EnigmaRoom {
  private socket?: WebSocket
  private disposed = false
  private state: RoomState = {
    ...emptyRoom,
    status: 'connecting',
    messages: [],
  }
  private timer?: ReturnType<typeof setTimeout>
  private pendingId = ''
  private readonly setup: Setup
  private readonly onState: (state: RoomState) => void
  private readonly onSent: () => void
  constructor(
    setup: Setup,
    onState: (state: RoomState) => void,
    onSent: () => void,
  ) {
    this.setup = setup
    this.onState = onState
    this.onSent = onSent
    this.emit()
    void this.start()
  }
  private emit() {
    if (!this.disposed)
      this.onState({ ...this.state, messages: [...this.state.messages] })
  }
  private fail(status: 'failed' | 'full' = 'failed') {
    clearTimeout(this.timer)
    this.pendingId = ''
    this.state = { ...this.state, status, count: 0, pending: false }
    this.emit()
    this.socket?.close()
  }
  private async start() {
    try {
      const room = await roomIdentifier(this.setup)
      if (this.disposed) return
      const url = new URL('/ws/enigma', window.location.href)
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
      const socket = new WebSocket(url)
      this.socket = socket
      this.timer = setTimeout(() => this.fail(), 8000)
      socket.onopen = () => {
        if (!this.disposed) socket.send(JSON.stringify({ type: 'join', room }))
      }
      socket.onerror = () => this.fail()
      socket.onclose = () => {
        clearTimeout(this.timer)
        if (
          this.disposed ||
          this.state.status === 'failed' ||
          this.state.status === 'full'
        )
          return
        this.state = {
          ...this.state,
          status: 'failed',
          pending: false,
          count: 0,
        }
        this.emit()
      }
      socket.onmessage = (event) => {
        if (
          this.disposed ||
          typeof event.data !== 'string' ||
          event.data.length > 8192
        )
          return
        try {
          const parsed: unknown = JSON.parse(event.data)
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
            throw new Error('frame')
          const value = parsed as Record<string, unknown>
          if (value.type === 'error' && value.code === 'room-full') {
            this.fail('full')
            return
          }
          const count = value.count
          if (
            value.type === 'joined' &&
            typeof value.participant === 'string' &&
            /^[a-f0-9-]{36}$/.test(value.participant) &&
            typeof count === 'number' &&
            Number.isInteger(count) &&
            count >= 1 &&
            count <= 32 &&
            this.state.status === 'connecting'
          ) {
            clearTimeout(this.timer)
            this.state = {
              ...this.state,
              status: 'connected',
              participant: value.participant,
              count,
            }
            this.emit()
            return
          }
          if (this.state.status !== 'connected') throw new Error('frame')
          if (
            value.type === 'presence' &&
            typeof count === 'number' &&
            Number.isInteger(count) &&
            count >= 1 &&
            count <= 32
          ) {
            this.state = { ...this.state, count }
            this.emit()
            return
          }
          if (
            value.type === 'message' &&
            typeof value.id === 'string' &&
            /^[A-Za-z0-9-]{1,64}$/.test(value.id) &&
            typeof value.sender === 'string' &&
            /^[a-f0-9-]{36}$/.test(value.sender) &&
            typeof value.ciphertext === 'string' &&
            value.ciphertext.length <= 2000
          ) {
            const mine = value.sender === this.state.participant
            const message: RoomMessage = {
              id: value.id,
              sender: value.sender,
              text: transformMessage(value.ciphertext, this.setup).text,
              ciphertext: value.ciphertext,
              mine,
            }
            if (
              !this.state.messages.some(
                (m) => m.id === message.id && m.sender === message.sender,
              )
            )
              this.state = {
                ...this.state,
                messages: [...this.state.messages, message].slice(-100),
              }
            if (mine && value.id === this.pendingId) {
              clearTimeout(this.timer)
              this.pendingId = ''
              this.state = { ...this.state, pending: false }
              this.onSent()
            }
            this.emit()
            return
          }
          throw new Error('frame')
        } catch {
          this.fail()
        }
      }
    } catch {
      this.fail()
    }
  }
  send(ciphertext: string) {
    if (
      this.state.status !== 'connected' ||
      this.state.pending ||
      this.socket?.readyState !== WebSocket.OPEN ||
      this.socket.bufferedAmount > 65536
    )
      return false
    this.pendingId = crypto.randomUUID()
    try {
      this.socket.send(
        JSON.stringify({ type: 'message', id: this.pendingId, ciphertext }),
      )
    } catch {
      this.fail()
      return false
    }
    this.state = { ...this.state, pending: true }
    this.emit()
    this.timer = setTimeout(() => this.fail(), 8000)
    return true
  }
  close() {
    this.disposed = true
    clearTimeout(this.timer)
    this.socket?.close()
  }
}
