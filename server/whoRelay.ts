import type { Server } from 'node:http'
import { attachRoomRelay } from './roomRelay.ts'
import { WhoGame } from './whoGame.ts'
export function attachWhoRelay(
  server: Server,
  options: { origins: string[]; trustProxy?: boolean },
) {
  return attachRoomRelay(
    server,
    options,
    '/ws/who',
    () => new WhoGame(),
    (game, { id }, v, now) => {
      if (v.type === 'voiceActivity')
        return game.voice.update(id, v.status) || undefined
      if (v.type === 'voiceLeave') {
        game.voice.leave(id)
        return
      }
      return game.act(id, v, now)
    },
    {
      maxPayload: 16384,
      handle: (game, id, v, send) => game.voice.handle(id, v, send),
    },
  )
}
