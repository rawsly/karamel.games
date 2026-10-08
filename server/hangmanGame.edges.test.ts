// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { HangmanGame } from './hangmanGame.ts'
import { HANGMAN_WORDS } from './hangmanWords.ts'
import type {
  HangmanAction,
  HangmanLanguage,
  HangmanOffer,
} from '../src/shared/hangman.ts'

const offer: HangmanOffer = {
  word: 'BANANA',
  category: 'Food',
  points: 120,
  perLetter: 20,
}
const offers = () => [
  offer,
  { ...offer, word: 'CAT', points: 60 },
  { ...offer, word: 'FOREST' },
]
function setup(count = 3, language: HangmanLanguage = 'en', provider = offers) {
  const game = new HangmanGame(language, provider)
  for (let i = 0; i < count; i++)
    expect(game.join(`p${i}`, `Player ${i}`)).toBe(true)
  expect(game.start('p0', 0)).toBe(true)
  return game
}
function act(
  game: HangmanGame,
  id: string,
  action: Partial<HangmanAction>,
  now = 1,
) {
  const s = game.view(id)
  return game.act(
    id,
    { round: s.round, turn: s.turn, ...action } as HangmanAction,
    now,
  )
}
function choose(game: HangmanGame, now = 1) {
  expect(
    act(game, game.view('').chooser, { type: 'select', index: 0 }, now),
  ).toBe(true)
}
function solve(game: HangmanGame, now = 2) {
  const s = game.view('')
  expect(
    act(
      game,
      s.active,
      { type: 'word', text: game.view(s.chooser).secret! },
      now,
    ),
  ).toBe(true)
}
function unchanged(game: HangmanGame, action: () => boolean) {
  const before = structuredClone(game.view('p0'))
  expect(action()).toBe(false)
  expect(game.view('p0')).toEqual(before)
}

describe('phase and identity guards', () => {
  it.each(['lobby', 'choosing', 'guessing', 'reveal', 'finished'] as const)(
    'rejects phase-inappropriate actions in %s without mutation',
    (phase) => {
      const game = setup(2)
      if (phase === 'lobby') game.leave('p1')
      if (['guessing', 'reveal'].includes(phase)) choose(game)
      if (phase === 'reveal') solve(game)
      if (phase === 'finished') {
        for (let n = 0; n < 6; n++) {
          choose(game)
          solve(game)
          act(game, 'p0', { type: 'next' })
        }
      }
      expect(game.view('').phase).toBe(phase)
      const invalid =
        phase === 'choosing'
          ? [
              { type: 'letter', letter: 'B' },
              { type: 'word', text: 'BANANA' },
              { type: 'next' },
            ]
          : phase === 'guessing'
            ? [{ type: 'select', index: 0 }, { type: 'next' }]
            : [
                { type: 'select', index: 0 },
                { type: 'letter', letter: 'B' },
                { type: 'word', text: 'BANANA' },
              ]
      for (const action of invalid)
        unchanged(game, () => act(game, 'p0', action as Partial<HangmanAction>))
      unchanged(game, () => act(game, 'intruder', { type: 'next' }))
      if (phase !== 'lobby' && phase !== 'finished')
        unchanged(game, () => game.start('p0', 1))
    },
  )
  it.each([-1, 3, 0.5, NaN, Infinity])(
    'rejects invalid offer index %s without changing the chooser deadline',
    (index) => {
      const game = setup()
      unchanged(game, () => act(game, 'p0', { type: 'select', index }))
    },
  )
  it.each(['', ' ', 'AB', '!', '1', '🙂', 'Q'])(
    'rejects invalid Turkish letter %j without consuming a turn',
    (letter) => {
      const game = setup(2, 'tr', () => [
        { word: 'KEDİ', category: 'Hayvan', points: 80, perLetter: 20 },
      ])
      choose(game)
      unchanged(game, () => act(game, 'p1', { type: 'letter', letter }))
    },
  )
  it.each(['', ' ', 'A B', 'CAT!', 'A\nB', 'A\u200bB', 'A'.repeat(41), '🙂'])(
    'rejects invalid whole word %j without using the attempt',
    (text) => {
      const game = setup()
      choose(game)
      unchanged(game, () => act(game, 'p1', { type: 'word', text }))
      expect(game.view('').players[1].attempted).toBe(false)
    },
  )
  it('rejects wrong round, future turn, chooser and unknown guesses without mutation', () => {
    const game = setup()
    choose(game)
    const s = game.view('')
    for (const action of [
      { type: 'letter', letter: 'A', round: s.round - 1, turn: s.turn },
      { type: 'letter', letter: 'A', round: s.round + 1, turn: s.turn },
      { type: 'letter', letter: 'A', round: s.round, turn: s.turn + 1 },
    ] as HangmanAction[])
      unchanged(game, () => game.act('p1', action, 2))
    for (const id of ['p0', 'p2', 'intruder'])
      unchanged(game, () => act(game, id, { type: 'word', text: 'BANANA' }))
  })
})

describe('deadline boundaries', () => {
  it('settles the round before advancing a simultaneously overdue turn', () => {
    const game = setup()
    choose(game)
    const before = game.view('')
    expect(before.turnDeadline).toBeLessThan(before.deadline)
    expect(game.tick(before.deadline)).toBe(true)
    expect(game.view('')).toMatchObject({
      phase: 'reveal',
      active: '',
      turn: before.turn,
      turnDeadline: 0,
      result: { reason: 'time', missing: 6 },
    })
  })
  it.each([-1, 0, 1])('choice deadline offset %i', (offset) => {
    const game = setup()
    const deadline = game.view('').deadline
    expect(game.tick(deadline - 1)).toBe(false)
    if (offset < 0)
      expect(
        act(game, 'p0', { type: 'select', index: 1 }, deadline + offset),
      ).toBe(true)
    else {
      unchanged(game, () =>
        act(game, 'p0', { type: 'select', index: 1 }, deadline + offset),
      )
      expect(game.tick(deadline + offset)).toBe(true)
      expect(game.view('p0').secret).toBe('BANANA')
    }
    expect(game.view('').players.map((p) => p.points)).toEqual([100, 100, 100])
    expect(game.view('').turnDeadline).toBe(deadline + offset + 20000)
  })
  it.each([-1, 0, 1])('turn deadline offset %i', (offset) => {
    const game = setup()
    choose(game)
    const s = game.view('')
    expect(game.tick(s.turnDeadline - 1)).toBe(false)
    if (offset < 0)
      expect(
        act(
          game,
          'p1',
          { type: 'letter', letter: 'A' },
          s.turnDeadline + offset,
        ),
      ).toBe(true)
    else {
      unchanged(game, () =>
        act(
          game,
          'p1',
          { type: 'letter', letter: 'A' },
          s.turnDeadline + offset,
        ),
      )
      expect(game.tick(s.turnDeadline + offset)).toBe(true)
      expect(game.view('').players).toEqual(s.players)
    }
    expect(game.view('').active).toBe('p2')
    expect(game.view('').turn).toBe(s.turn + 1)
  })
  it.each([-1, 0, 1])(
    'round deadline offset %i takes precedence over an expired turn',
    (offset) => {
      const game = setup()
      choose(game)
      const deadline = game.view('').deadline
      // Move the active turn close to the round deadline without changing scores.
      game.tick(deadline - 100)
      if (offset < 0) {
        expect(
          act(
            game,
            game.view('').active,
            { type: 'word', text: 'BANANA' },
            deadline + offset,
          ),
        ).toBe(true)
        expect(game.view('').result?.reason).toBe('solved')
      } else {
        unchanged(game, () =>
          act(
            game,
            game.view('').active,
            { type: 'word', text: 'BANANA' },
            deadline + offset,
          ),
        )
        expect(game.tick(deadline + offset)).toBe(true)
        expect(game.view('').result?.reason).toBe('time')
        expect(game.view('').players.map((p) => p.points)).toEqual([
          220, 100, 100,
        ])
      }
      expect(game.view('').active).toBe('')
      expect(game.view('').turnDeadline).toBe(0)
    },
  )
  it.each([0, 1])(
    'auto-advances reveal at deadline +%i once and resets round state',
    (offset) => {
      const game = setup()
      choose(game)
      solve(game)
      const s = game.view('')
      expect(game.tick(s.deadline - 1)).toBe(false)
      expect(game.tick(s.deadline + offset)).toBe(true)
      const next = game.view('')
      expect(next).toMatchObject({
        phase: 'choosing',
        chooser: 'p1',
        number: 2,
        turn: 0,
        result: null,
        offer: null,
        revealed: [],
        letters: [],
        mistakes: 0,
      })
      expect(next.round).toBeGreaterThan(s.round)
      expect(next.players.every((p) => p.found === 0 && !p.attempted)).toBe(
        true,
      )
      expect(game.tick(s.deadline + offset)).toBe(false)
      unchanged(game, () =>
        game.act(
          'p1',
          { type: 'select', index: 0, round: s.round, turn: 0 },
          s.deadline + offset,
        ),
      )
    },
  )
})

describe('scoring and fair rotations', () => {
  it('normalizes a decomposed Turkish whole-word guess through the authoritative game', () => {
    const game = setup(2, 'tr', () => [
      { word: 'ÇİÇEK', category: 'Doğa', points: 100, perLetter: 20 },
    ])
    choose(game)
    expect(
      act(game, 'p1', { type: 'word', text: '  c\u0327ic\u0327ek  ' }),
    ).toBe(true)
    expect(game.view('').result).toMatchObject({
      word: 'ÇİÇEK',
      reason: 'solved',
      missing: 0,
    })
    expect(game.view('').players.map((p) => p.points)).toEqual([100, 200])
  })
  it.each([0, 1, 2])('selects offer %i with no upfront charge', (index) => {
    const game = setup()
    expect(act(game, 'p0', { type: 'select', index })).toBe(true)
    expect(game.view('p0').secret).toBe(offers()[index].word)
    expect(game.view('').players.map((p) => p.points)).toEqual([100, 100, 100])
  })
  it.each([20, 30])(
    'charges half the whole-word value at rate %i before settling remaining positions',
    (perLetter) => {
      const game = setup(2, 'en', () => [
        { word: 'CAT', category: 'Animals', points: 3 * perLetter, perLetter },
      ])
      choose(game)
      act(game, 'p1', { type: 'word', text: 'DOG' })
      expect(game.view('').players[1].points).toBe(100 - (3 * perLetter) / 2)
      act(game, 'p1', { type: 'letter', letter: 'C' })
      game.tick(game.view('').deadline)
      expect(game.view('').players.map((p) => p.points)).toEqual([
        100 + 2 * perLetter,
        100 - (3 * perLetter) / 2 + perLetter,
      ])
    },
  )
  it.each(Array.from({ length: 7 }, (_, i) => i + 2))(
    'cycles every guesser and all three chooser rotations with %i players',
    (count) => {
      const game = setup(count)
      let now = 1
      for (let n = 0; n < count * 3; n++) {
        const chooser = `p${n % count}`
        expect(game.view('').chooser).toBe(chooser)
        choose(game, now)
        for (let turn = 0; turn < count - 1; turn++) {
          const s = game.view('')
          expect(s.active).toBe(
            `p${((n % count) + 1 + (turn % (count - 1))) % count}`,
          )
          expect(s.active).not.toBe(chooser)
          expect(game.tick(s.turnDeadline)).toBe(true)
          expect(game.view('').players).toEqual(s.players)
        }
        const s = game.view('')
        expect(game.tick(s.deadline)).toBe(true)
        expect(act(game, 'p1', { type: 'next' }, s.deadline + 1)).toBe(false)
        expect(act(game, 'p0', { type: 'next' }, s.deadline + 1)).toBe(true)
        now = s.deadline + 2
      }
      const final = game.view('')
      expect(final.phase).toBe('finished')
      expect(final.totalRounds).toBe(count * 3)
      expect(final.players.map((p) => p.chosen)).toEqual(Array(count).fill(3))
      expect(final.players.map((p) => p.points)).toEqual(Array(count).fill(460))
      expect(final.winners).toEqual(final.players.map((p) => p.id))
      expect(game.tick(Number.MAX_SAFE_INTEGER)).toBe(false)
      unchanged(game, () => act(game, 'p0', { type: 'next' }))
      expect(game.start('p1', 1000000)).toBe(false)
      expect(game.start('p0', 1000000)).toBe(true)
      expect(
        game
          .view('')
          .players.every(
            (p) =>
              p.points === 100 &&
              p.chosen === 0 &&
              !p.attempted &&
              p.found === 0,
          ),
      ).toBe(true)
      expect(game.view('').winners).toEqual([])
    },
  )
  it.each(
    Object.entries(HANGMAN_WORDS).flatMap(([language, words]) =>
      words.map((word) => ({ language: language as HangmanLanguage, ...word })),
    ),
  )(
    'credits every position in $language $word at $perLetter points',
    ({ language, ...word }) => {
      const game = setup(3, language, () => [word])
      choose(game)
      expect(game.view('').players.map((p) => p.points)).toEqual([
        100, 100, 100,
      ])
      const owners = new Map([
        ['p1', 0],
        ['p2', 0],
      ])
      for (const letter of new Set(word.word)) {
        const id = game.view('').active
        owners.set(
          id,
          owners.get(id)! + [...word.word].filter((c) => c === letter).length,
        )
        expect(act(game, id, { type: 'letter', letter })).toBe(true)
        if (game.view('').phase === 'guessing') {
          expect(game.view('').players.map((p) => p.points)).toEqual([
            100, 100, 100,
          ])
          unchanged(game, () =>
            act(game, game.view('').active, { type: 'letter', letter }),
          )
        }
      }
      const s = game.view('')
      expect(s.result).toMatchObject({
        reason: 'solved',
        missing: 0,
        word: word.word,
      })
      expect(s.players.map((p) => p.points)).toEqual([
        100,
        100 + owners.get('p1')! * word.perLetter,
        100 + owners.get('p2')! * word.perLetter,
      ])
      expect(
        s.result!.awards.reduce((sum, award) => sum + award.points, 0),
      ).toBe(word.points)
      expect(
        s.result!.awards.reduce((sum, award) => sum + award.positions, 0),
      ).toBe([...word.word].length)
      expect(game.tick(3)).toBe(false)
      expect(game.view('').players).toEqual(s.players)
    },
  )
  it('settles prior discoveries after the sixth mistake and rejects duplicate settlement', () => {
    const game = setup(2)
    choose(game)
    act(game, 'p1', { type: 'letter', letter: 'A' })
    for (const letter of 'CDEFG') act(game, 'p1', { type: 'letter', letter })
    expect(game.view('').phase).toBe('guessing')
    act(game, 'p1', { type: 'word', text: 'TIGER' })
    const s = game.view('')
    expect(s.result).toMatchObject({
      reason: 'mistakes',
      missing: 3,
      awards: [
        { id: 'p0', positions: 3, points: 60 },
        { id: 'p1', positions: 3, points: 60 },
      ],
    })
    expect(s.players.map((p) => p.points)).toEqual([160, 60])
    unchanged(game, () => act(game, 'p1', { type: 'word', text: 'BANANA' }))
    expect(game.tick(3)).toBe(false)
    expect(game.view('').players).toEqual(s.players)
  })
  it('resets whole-word attempts in the next round and credits only still-hidden positions', () => {
    const game = setup(3)
    choose(game)
    act(game, 'p1', { type: 'word', text: 'TIGER' })
    act(game, 'p2', { type: 'letter', letter: 'A' })
    unchanged(game, () => act(game, 'p1', { type: 'word', text: 'BANANA' }))
    act(game, 'p1', { type: 'letter', letter: 'N' })
    expect(act(game, 'p2', { type: 'word', text: '  banana  ' })).toBe(true)
    expect(game.view('').players.map((p) => p.points)).toEqual([100, 80, 180])
    act(game, 'p0', { type: 'next' })
    choose(game)
    expect(act(game, 'p2', { type: 'word', text: 'BANANA' })).toBe(true)
  })
})

describe('membership, snapshots and chat', () => {
  it('accepts exact-length Unicode names and rejects one extra character without adding a player', () => {
    const game = new HangmanGame('en', offers)
    expect(game.join('p0', '🙂'.repeat(20))).toBe(true)
    unchanged(game, () => game.join('p1', '🙂'.repeat(21)))
    unchanged(game, () => game.join('p1', ' '))
    unchanged(game, () => game.join('p1', 'Hidden\u200b'))
  })
  it('allows finished-lobby joins and departures without resetting remaining scores until replay', () => {
    const game = setup(2)
    for (let n = 0; n < 6; n++) {
      choose(game)
      solve(game)
      act(game, 'p0', { type: 'next' })
    }
    const finished = structuredClone(game.view(''))
    const snapshot = game.view('')
    snapshot.winners.splice(0)
    expect(game.view('').winners).toEqual(finished.winners)
    expect(game.join('p2', 'New')).toBe(true)
    expect(game.view('').players[2].points).toBe(100)
    game.leave('p1')
    expect(game.view('').players[0].points).toBe(finished.players[0].points)
    expect(game.view('').phase).toBe('finished')
    expect(game.start('p0', 1000)).toBe(true)
    expect(game.view('').players.map((p) => p.points)).toEqual([100, 100])
  })
  it.each(['choosing', 'guessing', 'reveal'] as const)(
    'cancels %s on departure of every role without awarding a winner',
    (phase) => {
      for (const id of ['p0', 'p1', 'p2']) {
        const game = setup()
        if (phase !== 'choosing') {
          choose(game)
          act(game, 'p1', { type: 'word', text: 'TIGER' })
        }
        if (phase === 'reveal') solve(game)
        const revision = game.view('').round
        game.leave(id)
        const s = game.view('')
        expect(s).toMatchObject({
          phase: 'lobby',
          cancelled: true,
          host: id === 'p0' ? 'p1' : 'p0',
          chooser: '',
          active: '',
          deadline: 0,
          turnDeadline: 0,
          secret: null,
          choices: [],
          offer: null,
          result: null,
          winners: [],
          letters: [],
          revealed: [],
          mistakes: 0,
        })
        expect(
          s.players.every(
            (p) =>
              p.points === 100 &&
              p.chosen === 0 &&
              !p.attempted &&
              p.found === 0,
          ),
        ).toBe(true)
        expect(game.tick(Number.MAX_SAFE_INTEGER)).toBe(false)
        expect(game.join(id, 'Fresh identity')).toBe(true)
        expect(game.start(s.host, 1000)).toBe(true)
        expect(game.view('').round).toBeGreaterThan(revision)
        expect(game.view('').cancelled).toBe(false)
      }
    },
  )
  it('handles duplicate membership, unknown departures, empty lobbies and host transfer', () => {
    const game = new HangmanGame('en', offers)
    expect(game.join('p0', '  Host  ')).toBe(true)
    expect(game.view('').players[0].name).toBe('Host')
    unchanged(game, () => game.join('p0', 'Duplicate'))
    const before = game.view('')
    game.leave('missing')
    expect(game.view('')).toEqual(before)
    game.leave('p0')
    expect(game.view('')).toMatchObject({
      host: '',
      players: [],
      phase: 'lobby',
    })
    expect(game.start('p0', 0)).toBe(false)
    expect(game.join('p1', 'New host')).toBe(true)
    expect(game.view('').host).toBe('p1')
  })
  it('snapshots cannot mutate players, choices, revealed positions, offer, result, awards, winners or messages', () => {
    const game = setup()
    game.chat('p0', 'Hello')
    const choosing = game.view('p0')
    choosing.choices[0].word = 'INJECTED'
    choosing.choices.splice(0)
    choose(game)
    const before = structuredClone(game.view('p0'))
    const copy = game.view('p0')
    copy.players[0].points = 99999
    copy.players.push(copy.players[0])
    copy.revealed[0] = 'X'
    copy.letters.push('X')
    copy.messages[0].text = 'Changed'
    copy.offer!.points = 99999
    copy.winners.push('intruder')
    expect(game.view('p0')).toEqual(before)
    solve(game)
    const settled = structuredClone(game.view('p0'))
    const reveal = game.view('p0')
    reveal.result!.word = 'Changed'
    reveal.result!.awards[0].points = 99999
    reveal.result!.awards.pop()
    expect(game.view('p0')).toEqual(settled)
    expect(settled.result?.word).toBe('BANANA')
  })
  it('trims chat, rejects unauthorized and invalid messages, retains exactly the latest 40 with monotonic IDs', () => {
    const game = setup()
    for (const text of ['', ' ', 'A'.repeat(201), '\nBad', 'Hidden\u200b'])
      unchanged(game, () => game.chat('p1', text))
    unchanged(game, () => game.chat('intruder', 'Hello'))
    expect(game.chat('p0', '🙂'.repeat(200))).toBe(true)
    for (let i = 0; i < 41; i++)
      expect(game.chat('p1', `  Message ${i}  `)).toBe(true)
    const s = game.view('')
    expect(s.messages).toHaveLength(40)
    expect(s.messages[0]).toEqual({ id: 3, player: 'p1', text: 'Message 1' })
    expect(s.messages.at(-1)).toEqual({
      id: 42,
      player: 'p1',
      text: 'Message 40',
    })
    expect(s.players.map((p) => p.points)).toEqual([100, 100, 100])
    expect(s.phase).toBe('choosing')
  })
})
