import type { Server } from 'node:http'
import { attachRoomRelay } from './roomRelay.ts'
import { HangmanGame } from './hangmanGame.ts'
import { type HangmanAction } from '../src/shared/hangman.ts'
import type { hangmanOffers } from './hangmanWords.ts'
type Options = {
  origins: string[]
  trustProxy?: boolean
  offers?: typeof hangmanOffers
}
export function attachHangmanRelay(server: Server, options: Options) {
  return attachRoomRelay(
    server,
    options,
    '/ws/hangman',
    (language) => new HangmanGame(language, options.offers),
    (game, client, value, now, error) => {
      let changed: boolean
      if (value.type === 'start') changed = game.start(client.id, now)
      else if (value.type === 'chat') {
        if (typeof value.text !== 'string' || value.text.length > 400) {
          error('invalid')
          return
        }
        if (now - client.chatAt < 500) {
          error('slow')
          return
        }
        changed = game.chat(client.id, value.text)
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
        changed = game.act(client.id, action, now)
      }
      return changed
    },
  )
}
