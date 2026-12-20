import type { Server } from 'node:http'
import { attachRoomRelay } from './roomRelay.ts'
import { TombalaGame } from './tombalaGame.ts'
export function attachTombalaRelay(
  server: Server,
  options: { origins: string[]; trustProxy?: boolean },
) {
  return attachRoomRelay(
    server,
    options,
    '/ws/tombala',
    (_, rules) => new TombalaGame(rules),
    (game, client, value, now, error, privateSend) => {
      if (value.type === 'configure')
        return game.configure(client.id, value.key, value.enabled)
      if (value.type === 'chat') {
        const event = game.chat(client.id, value.text, now)
        if (!event) {
          privateSend(client.id, { type: 'chatRejected' })
          return
        }
        for (const p of game.view('').players)
          if (!p.bot) privateSend(p.id, event)
        return
      }
      if (value.type === 'reaction') {
        const event = game.react(client.id, value.to, value.emoji, now)
        if (event) {
          privateSend(event.to, event)
          privateSend(client.id, event)
        }
        return
      }
      if (value.type === 'voiceActivity')
        return game.voice.update(client.id, value.status) || undefined
      if (value.type === 'voiceLeave') {
        const changed = game.voice.activity(client.id) !== 'idle'
        game.voice.leave(client.id)
        return changed || undefined
      }
      if (value.type === 'mark') {
        if (game.mark(client.id, value.round, value.index, value.number, now))
          return true
        error('mark')
        return
      }
      if (value.type === 'pauseDraw')
        return game.pauseDraw(client.id, value.round, value.paused, now)
      if (value.type === 'draw')
        return game.draw(client.id, value.round, value.previous, now)
      if (value.type === 'addBot') return game.addBot(client.id)
      if (value.type === 'removeBot') return game.removeBot(client.id, value.id)
      if (value.type === 'pick' || value.type === 'release') {
        const ok =
          value.type === 'pick'
            ? game.pick(client.id, value.round, value.count, value.option, now)
            : game.release(client.id, value.round, value.option, now)
        if (ok) return true
        error('unavailable')
        return
      }
      return value.type === 'start' && game.start(client.id, now)
    },
    {
      maxPayload: 16384,
      handle: (game, id, value, send) => game.voice.handle(id, value, send),
    },
  )
}
