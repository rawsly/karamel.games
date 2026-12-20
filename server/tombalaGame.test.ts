import { expect, it } from 'vitest'
import { TombalaGame, ticket, botQuantity } from './tombalaGame.ts'
it('deals 15 distinct numbers in sorted decade columns', () => {
  for (let i = 0; i < 100; i++) {
    const card = ticket()
    expect(new Set(card.flat().filter(Boolean)).size).toBe(15)
    for (const row of card) expect(row.filter(Boolean)).toHaveLength(5)
    for (let c = 0; c < 9; c++) {
      const col = card.map((r) => r[c]).filter(Boolean)
      expect(col.length).toBeGreaterThan(0)
      expect(col).toEqual([...col].sort((a, b) => a - b))
      for (const n of col) expect(Math.min(8, Math.floor(n / 10))).toBe(c)
    }
  }
})
it('locks purchases and conserves coins through ten rounds', () => {
  const game = new TombalaGame()
  game.join('a', 'Ada')
  game.join('b', 'Bob')
  expect(game.start('b', 0)).toBe(false)
  expect(game.start('a', 0)).toBe(true)
  let now = 0
  for (let round = 1; round <= 10; round++) {
    expect(choose(game, 'a', round, 4)).toBe(false)
    const budget = game.view('a').players[0].balance - (10 - round) * 10
    const count = budget >= 40 ? 3 : budget >= 25 ? 2 : 1
    expect(choose(game, 'a', round, count)).toBe(true)
    expect(choose(game, 'a', round, 1)).toBe(false)
    expect(choose(game, 'b', round, 1)).toBe(true)
    expect(game.view('a').cards).toHaveLength(count)
    expect(game.view('b').cards).toHaveLength(1)
    now = playRound(game, round, now)
    const state = game.view('a')
    expect(state.phase).toBe(round === 10 ? 'finished' : 'result')
    expect(state.winners.length).toBeGreaterThan(0)
    expect(new Set(state.called).size).toBe(state.called.length)
    expect(state.players.reduce((sum, p) => sum + p.balance, 0)).toBe(600)
    game.tick((now += 15000))
    if (round === 10) {
      const final = game.view('a')
      const top = Math.max(...final.players.map((p) => p.balance))
      const champions = final.players.filter((p) => p.balance === top)
      game.leave(champions[0].id)
      expect(game.view('').champions).toEqual(champions.map((p) => p.name))
    }
  }
})
it('auto-buys one card and resets a deserted match', () => {
  const game = new TombalaGame()
  game.join('a', 'Ada')
  game.join('b', 'Bob')
  game.start('a', 0)
  expect(choose(game, 'a', 0, 2)).toBe(false)
  game.tick(20000)
  expect(game.view('b')).toMatchObject({
    pot: 20,
    phase: 'draw',
    players: [{ balance: 290 }, { balance: 290 }],
  })
  game.leave('a')
  expect(game.view('b')).toMatchObject({ phase: 'lobby', pot: 0, cards: [] })
  game.join('c', 'Cat')
  expect(game.start('b', 21000)).toBe(true)
})

it('reserves management for the human host and clears abandoned bot rooms', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  expect(g.addBot('a')).toBe(true)
  const bot = g.view('').players[1]
  expect(bot.bot).toBe(true)
  g.join('b', 'Bob')
  expect(g.addBot('b')).toBe(false)
  expect(g.removeBot('b', bot.id)).toBe(false)
  expect(g.removeBot('a', 'b')).toBe(false)
  for (let i = 0; i < 5; i++) expect(g.addBot('a')).toBe(true)
  expect(g.addBot('a')).toBe(false)
  expect(g.join('c', 'Cat')).toBe(false)
  g.leave('a')
  expect(g.view('').players[0].id).toBe('b')
  expect(g.removeBot('b', bot.id)).toBe(true)
  expect(g.start('b', 0)).toBe(true)
  g.leave('b')
  expect(g.view('').players).toHaveLength(0)
})

it.each([1, 2])(
  'plays ten rounds and rematches with %i human players and bots',
  (humans) => {
    const g = new TombalaGame()
    g.join('a', 'Ada')
    g.addBot('a')
    g.addBot('a')
    if (humans === 2) g.join('b', 'Bob')
    let now = 0
    expect(g.start('a', now)).toBe(true)
    const roster = g.view('').players
    expect(roster.filter((p) => p.bot)).toHaveLength(2)
    for (let round = 1; round <= 10; round++) {
      const shop = g.view('a')
      expect(shop.round).toBe(round)
      expect(g.addBot('a')).toBe(false)
      expect(g.removeBot('a', roster.at(-1)?.id)).toBe(false)
      for (const p of shop.players) {
        if (p.bot) expect([1, 2, 3]).toContain(p.count)
        else expect(choose(g, p.id, round, 2)).toBe(true)
      }
      const draw = g.view('a')
      expect(draw.phase).toBe('draw')
      expect(draw.pot).toBe(
        draw.players.reduce((s, p) => s + [0, 10, 25, 40][p.count], 0),
      )
      now = playRound(g, round, now)
      const end = g.view('')
      for (const viewer of roster.filter((p) => !p.bot)) {
        expect(g.view(viewer.id).players.map((p) => p.balance)).toEqual(
          end.players.map((p) => p.balance),
        )
      }
      expect(end.phase).toBe(round === 10 ? 'finished' : 'result')
      expect(end.cards).toEqual([])
      const winners = roster.filter((p) =>
        g
          .view(p.id)
          .cards.some((card) =>
            card.flat().every((n) => !n || end.called.includes(n)),
          ),
      )
      expect(end.winners).toEqual(winners.map((p) => p.name))
      for (const [i, p] of end.players.entries()) {
        const gain = p.balance - draw.players[i].balance
        const share = end.winners.includes(p.name)
          ? end.pot / winners.length
          : 0
        expect([Math.floor(share), Math.ceil(share)]).toContain(gain)
      }
      expect(end.players.reduce((s, p) => s + p.balance, 0)).toBe(
        300 * roster.length,
      )
      g.tick((now += 8000))
    }
    expect(g.view('').champions.length).toBeGreaterThan(0)
    expect(g.start('a', now)).toBe(true)
    const replay = g.view('a')
    expect(replay).toMatchObject({
      round: 1,
      phase: 'shop',
      champions: [],
      called: [],
      winners: [],
    })
    expect(replay.players.map((p) => p.id)).toEqual(roster.map((p) => p.id))
    for (const p of replay.players)
      expect(p.balance + [0, 10, 25, 40][p.count]).toBe(300)
  },
)

function playRound(g: TombalaGame, round: number, now: number, skip = '') {
  const humans = g
    .view('')
    .players.filter((p) => !p.bot && p.id !== skip)
    .map((p) => ({ id: p.id, cards: g.view(p.id).cards }))
  for (let i = 0; i < 90 && g.view('').phase === 'draw'; i++) {
    expect(g.draw('a', round, i, now)).toBe(true)
    g.tick((now += 1200))
    const n = g.view('').called.at(-1)!
    for (const p of humans)
      p.cards.forEach((card, index) => {
        if (card.flat().includes(n) && g.view('').phase === 'draw')
          expect(g.mark(p.id, round, index, n, now)).toBe(true)
      })
  }
  return now
}
it('only the current host draws, even immediately, and time never closes a number', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.addBot('a')
  g.join('b', 'Bob')
  g.start('a', 0)
  expect(g.draw('a', 1, 0, 0)).toBe(false)
  g.tick(20000)
  g.tick(60000)
  expect(g.view('a').called).toEqual([])
  expect(g.draw('b', 1, 0, 60000)).toBe(false)
  expect(g.draw('a', 1, 0, 60000)).toBe(true)
  g.leave('a')
  expect(g.tick(61200)).toBe(true)
  expect(g.draw('a', 1, 1, 61201)).toBe(false)
  expect(g.draw('b', 1, 1, 61201)).toBe(true)
  g.tick(120000)
  expect(g.view('b').called).toHaveLength(2)
  expect(g.draw('b', 1, 1, 120000)).toBe(false)
  expect(g.draw('b', 2, 2, 120000)).toBe(false)
  expect(g.draw('b', 1, 2, 120000)).toBe(true)
  expect(g.view('b').players.find((p) => p.bot)?.tickets).toHaveLength(
    g.view('b').players.find((p) => p.bot)!.count,
  )
})
it.each([0, 1, 2])(
  'accepts manual marks after %i more calls and a long pause',
  (delay) => {
    const g = new TombalaGame()
    g.join('a', 'Ada')
    g.join('b', 'Bob')
    g.start('a', 0)
    choose(g, 'a', 1, 2)
    choose(g, 'b', 1, 1)
    const cards = g.view('a').cards
    let now = 0
    for (let i = 0; i < 90; i++) {
      g.draw('a', 1, i, now)
      g.tick(now + 1200)
      const n = g.view('a').called.at(-1)!
      if (cards[1].flat().includes(n)) g.mark('a', 1, 1, n, now)
      if (cards[0].flat().includes(n)) {
        for (let j = 1; j <= delay; j++) {
          expect(g.draw('a', 1, i + j, now)).toBe(true)
          g.tick((now += 1200))
        }
        expect(g.view('a').marks[0]).toEqual([])
        expect(g.mark('a', 1, 0, 91, now)).toBe(false)
        expect(g.mark('a', 2, 0, n, now)).toBe(false)
        expect(g.mark('a', 1, 3, n, now)).toBe(false)
        g.tick((now += 60000))
        expect(g.view('a').missed).toEqual([false, false])
        expect(g.mark('a', 1, 0, n, now)).toBe(true)
        expect(g.mark('a', 1, 0, n, now)).toBe(false)
        expect(g.view('b').marks).toEqual([[]])
        return
      }
    }
    throw Error('missing card hit')
  },
)
it('refunds a dead round and moves on without inventing a winner', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.start('a', 0)
  choose(g, 'a', 1, 2)
  choose(g, 'b', 1, 1)
  for (let i = 0; i <= 90 && g.view('').phase === 'draw'; i++) {
    const previous = g.view('').called.at(-3)
    g.draw('a', 1, i, i)
    g.tick(i + 1200)
    if (previous) expect(g.mark('a', 1, 0, previous, i)).toBe(false)
  }
  expect(g.view('a')).toMatchObject({
    phase: 'result',
    missed: [true, true],
    winners: [],
    players: [{ balance: 300 }, { balance: 300 }],
  })
  g.tick(g.view('a').deadline)
  expect(g.view('a')).toMatchObject({ round: 2, phase: 'shop', missed: [] })
})

it('a skipped card cannot catch up or win but another ticket can still win', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.start('a', 0)
  choose(g, 'a', 1, 2)
  choose(g, 'b', 1, 1)
  const cards = g.view('a').cards
  let skipped = -1,
    missed = 0
  for (let i = 0; i < 90 && g.view('').phase === 'draw'; i++) {
    g.draw('a', 1, i, i)
    g.tick(i + 1200)
    const n = g.view('a').called.at(-1)!
    if (missed && g.view('a').called.slice(-3).includes(missed)) {
      expect(g.view('a').missed[skipped]).toBe(false)
    } else if (missed) {
      expect(g.view('a').missed[skipped]).toBe(true)
      expect(g.view('a').missed[1 - skipped]).toBe(false)
      expect(g.mark('a', 1, skipped, missed, i)).toBe(false)
      expect(g.mark('a', 1, skipped, n, i)).toBe(false)
    }
    if (skipped < 0) {
      skipped = cards.findIndex((card) => card.flat().includes(n))
      if (skipped < 0) continue
      missed = n
    }
    if (cards[1 - skipped].flat().includes(n)) {
      expect(g.mark('a', 1, 1 - skipped, n, i)).toBe(true)
    }
  }
  expect(g.view('a')).toMatchObject({
    phase: 'result',
    winners: ['Ada'],
    players: [{ balance: 310 }, { balance: 290 }],
  })
})

it('limits private reactions per sender across recipients and game phases', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.join('c', 'Cem')
  g.addBot('a')
  for (const id of ['a', 'unknown', g.view('').players[3].id])
    expect(g.react('a', id, '👏', 0)).toBeUndefined()
  expect(g.react('a', 'b', 'invalid', 0)).toBeUndefined()
  expect(g.react('a', 'b', '👏', 0)).toMatchObject({
    from: 'a',
    to: 'b',
    emoji: '👏',
  })
  g.start('a', 1)
  expect(g.react('a', 'c', '👏', 4999)).toBeUndefined()
  expect(g.react('b', 'a', '👏', 4999)).toBeDefined()
  expect(g.react('a', 'c', '👏', 5000)).toBeDefined()
  g.leave('b')
  expect(g.react('a', 'b', '👏', 10000)).toBeUndefined()
})

function choose(g: TombalaGame, id: string, round: number, count: number) {
  const shop = g.view(id).shop
  if (!shop) return false
  const picks = shop.options.filter((o) => o.numbers).slice(0, count)
  return (
    picks.length === count &&
    picks.every((o) =>
      g.pick(id, round, count, o.id, g.view(id).deadline - 20000),
    )
  )
}
it('reserves real tickets exclusively and charges only on completion', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.start('a', 100)
  const [first, second, third, fourth] = g.view('a').shop!.options
  expect(g.view('b').shop!.options).toEqual(g.view('a').shop!.options)
  expect(g.pick('a', 1, 3, first.id, 101)).toBe(true)
  expect(g.pick('a', 1, 3, first.id, 102)).toBe(false)
  expect(g.pick('b', 1, 1, first.id, 102)).toBe(false)
  expect(g.pick('a', 1, 2, second.id, 102)).toBe(false)
  expect(g.pick('a', 1, 3, 'invented', 102)).toBe(false)
  expect(g.view('b').shop!.options[0].numbers).toBeNull()
  expect(g.view('a').pot).toBe(0)
  expect(g.release('b', 1, first.id, 103)).toBe(false)
  expect(g.release('a', 1, first.id, 103)).toBe(true)
  expect(g.pick('b', 1, 1, first.id, 104)).toBe(true)
  for (const o of [third, second, fourth])
    expect(g.pick('a', 1, 3, o.id, 105)).toBe(true)
  expect(g.view('a')).toMatchObject({
    shop: null,
    phase: 'draw',
    cards: [third.numbers, second.numbers, fourth.numbers],
    pot: 50,
    players: [{ balance: 260 }, { balance: 290 }],
  })
  expect(g.view('b').cards).toEqual([first.numbers])
})
it('enforces the exact shop deadline and defaults unfinished hands to one unique ticket', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.start('a', 0)
  const [first, second, third] = g.view('a').shop!.options
  g.pick('a', 1, 3, first.id, 19000)
  g.pick('a', 1, 3, second.id, 19999)
  expect(g.pick('a', 1, 3, third.id, 20000)).toBe(false)
  expect(g.release('a', 1, first.id, 20000)).toBe(false)
  expect(g.tick(20000)).toBe(true)
  expect(g.view('a')).toMatchObject({
    phase: 'draw',
    pot: 20,
    cards: [first.numbers],
  })
  expect(g.view('b').cards).toHaveLength(1)
  expect(g.view('b').cards).not.toEqual(g.view('a').cards)
})
it('releases abandoned reservations and shares one unique pool with bots', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  for (let i = 0; i < 6; i++) g.addBot('a')
  g.start('a', 0)
  const option = g.view('a').shop!.options.find((o) => o.numbers)!
  g.pick('b', 1, 3, option.id, 1)
  g.leave('b')
  expect(g.pick('a', 1, 3, option.id, 2)).toBe(true)
  const rest = g
    .view('a')
    .shop!.options.filter((o) => o.numbers && o.id !== option.id)
  for (const o of rest.slice(0, 2)) g.pick('a', 1, 3, o.id, 3)
  const hands = g.view('').players.flatMap((p) => g.view(p.id).cards)
  expect(new Set(hands.map((hand) => JSON.stringify(hand))).size).toBe(
    hands.length,
  )
  expect(g.view('').phase).toBe('draw')
})

it('keeps the next ball secret until the server finishes mixing, exactly once', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.start('a', 0)
  g.tick(20000)
  expect(g.draw('a', 1, 0, 30000)).toBe(true)
  expect(g.view('b')).toMatchObject({
    phase: 'mixing',
    called: [],
    calledAt: 0,
  })
  expect(g.draw('a', 1, 0, 30100)).toBe(false)
  expect(g.tick(31199)).toBe(false)
  expect(g.tick(31200)).toBe(true)
  const n = g.view('a').called[0]
  expect(g.view('b').called).toEqual([n])
  expect(g.tick(60000)).toBe(false)
  expect(g.draw('a', 1, 1, 60000)).toBe(true)
  expect(g.mark('a', 1, 0, n, 60001)).toBe(false)
  expect(g.view('a').called).toEqual([n])
})

it('shares only dealt tickets, real marks and eliminations with other seats', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.addBot('a')
  g.start('a', 0)
  const watch = () => g.view('b').players.find((p) => p.id === 'a')!.tickets
  expect(watch()).toEqual([])
  choose(g, 'a', 1, 2)
  expect(watch().map((c) => c.numbers)).toEqual(g.view('a').cards)
  expect(g.view('a').players[0].tickets).toEqual([])
  choose(g, 'b', 1, 1)
  const hand = g.view('a').cards
  let hit = -1
  for (let i = 0; i < 90; i++) {
    g.draw('a', 1, i, 2000 * i)
    g.tick(2000 * i + 1200)
    const n = g.view('a').called.at(-1)!
    if (hand[0].flat().includes(n) && hit < 0) {
      expect(watch()[0].marks).toEqual([])
      expect(g.mark('a', 1, 0, n, 2000 * i + 1201)).toBe(true)
      expect(watch()[0].marks).toEqual([n])
      hit = n
    }
    if (watch()[1].missed && hit > 0) break
  }
  expect(watch()[1].missed).toBe(true)
  const bot = g.view('b').players.find((p) => p.bot)!
  expect(bot.tickets.map((t) => t.marks)).toEqual(g.view(bot.id).marks)
})

it('reserves a minimum purchase through ten consecutive losses', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.start('a', 0)
  let now = 0
  for (const [i, n] of [3, 3, 3, 3, 3, 3, 2, 1, 1, 1].entries()) {
    if (n < 3) expect(choose(g, 'a', i + 1, n + 1)).toBe(false)
    expect(choose(g, 'a', i + 1, n)).toBe(true)
    choose(g, 'b', i + 1, 1)
    now = playRound(g, i + 1, now, 'a')
    g.tick((now += 15000))
  }
  expect(g.view('a').players[0].balance).toBe(5)
})

it('protects a lead and takes affordable risks when behind late', () => {
  expect(botQuantity(400, 400, 200, 8, 3)).toBe(2)
  expect(botQuantity(200, 400, 200, 7, 1)).toBe(2)
  expect(botQuantity(200, 400, 200, 8, 1)).toBe(3)
  expect(botQuantity(59, 400, 59, 8, 3)).toBe(2)
  expect(botQuantity(44, 400, 44, 8, 3)).toBe(1)
  expect(botQuantity(40, 400, 40, 10, 1)).toBe(3)
})

it('locks room options, deals and marks automatically and rotates only human callers', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.addBot('a')
  g.join('b', 'Bob')
  g.join('c', 'Cem')
  expect(g.view('a').rules).toEqual({
    rotate: false,
    autoPick: false,
    autoMark: false,
    autoDraw: false,
    drawSeconds: 5,
  })
  expect(g.configure('b', 'rotate', true)).toBe(false)
  expect(g.configure('a', 'unknown', true)).toBe(false)
  expect(g.configure('a', 'rotate', 'yes')).toBe(false)
  for (const option of ['rotate', 'autoPick', 'autoMark'])
    expect(g.configure('a', option, true)).toBe(true)
  g.start('a', 0)
  expect(g.configure('a', 'rotate', false)).toBe(false)
  expect(g.pick('a', 1, 3, 'fake', 0)).toBe(false)
  expect(g.pick('a', 1, 3, null, 0)).toBe(true)
  expect(g.view('a').players[0].balance).toBe(260)
  let now = 20000
  for (let round = 1; round <= 10; round++) {
    g.tick(now)
    const caller = ['a', 'b', 'c'][(round - 1) % 3]
    expect(g.view('b').caller).toBe(caller)
    expect(g.draw(caller === 'a' ? 'b' : 'a', round, 0, now)).toBe(false)
    for (let i = 0; i < 90 && g.view('').phase === 'draw'; i++) {
      expect(g.draw(caller, round, i, now)).toBe(true)
      g.tick((now += 1200))
    }
    const v = g.view('a')
    expect(v.winners.length).toBeGreaterThan(0)
    v.cards.forEach((card, i) =>
      expect(v.marks[i]).toEqual(
        v.called.filter((n) => card.flat().includes(n)),
      ),
    )
    g.tick((now += 8000))
    now += 20000
  }
  expect(g.configure('a', 'autoMark', false)).toBe(true)
  g.start('a', now)
  expect(g.view('a').caller).toBe('a')
  g.leave('a')
  expect(g.view('c').caller).toBe('b')
})
it('attributes bounded chat to the seat and limits bursts', () => {
  const g = new TombalaGame()
  g.join('a', 'Ada')
  g.addBot('a')
  expect(g.chat('fake', 'hi', 0)).toBeUndefined()
  expect(g.chat('a', ' ', 0)).toBeUndefined()
  expect(g.chat('a', 'x'.repeat(241), 0)).toBeUndefined()
  expect(g.chat('a', ' Merhaba ', 0)).toMatchObject({
    name: 'Ada',
    text: 'Merhaba',
  })
  expect(g.chat('a', 'spam', 1)).toBeUndefined()
  expect(g.chat('a', 'hello', 1500)).toBeDefined()
})

it('only accepts boolean creation rules and keeps ownership with the host', () => {
  const g = new TombalaGame({
    rotate: true,
    autoMark: 'true',
    autoPick: false,
    other: true,
  })
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  expect(g.view('b').rules).toEqual({
    rotate: true,
    autoPick: false,
    autoMark: false,
    autoDraw: false,
    drawSeconds: 5,
  })
  expect(g.configure('b', 'rotate', false)).toBe(false)
  expect(g.configure('a', 'rotate', false)).toBe(true)
  expect(g.view('b').rules.rotate).toBe(false)
})

it('schedules calls, freezes mixing and transfers pause control to the host', () => {
  const g = new TombalaGame({ autoDraw: true, drawSeconds: 1 })
  g.join('a', 'Ada')
  g.join('b', 'Bob')
  g.addBot('a')
  expect(g.view('b').rules.drawSeconds).toBe(5)
  for (const n of [1, 2.5, 61, '3'])
    expect(g.configure('a', 'drawSeconds', n)).toBe(false)
  expect(g.configure('b', 'drawSeconds', 2)).toBe(false)
  expect(g.configure('a', 'drawSeconds', 3)).toBe(true)
  g.start('a', 0)
  g.tick(20000)
  expect(g.draw('a', 1, 0, 20001)).toBe(false)
  expect(g.pauseDraw('b', 1, true, 20001)).toBe(false)
  expect(g.tick(21799)).toBe(false)
  expect(g.tick(21800)).toBe(true)
  expect(g.pauseDraw('a', 1, true, 22000)).toBe(true)
  expect(g.tick(30000)).toBe(false)
  expect(g.view('b').called).toEqual([])
  g.leave('a')
  expect(g.pauseDraw('b', 1, false, 30000)).toBe(true)
  expect(g.tick(30999)).toBe(false)
  expect(g.tick(31000)).toBe(true)
  expect(g.view('b').called).toHaveLength(1)
  expect(g.pauseDraw('b', 1, true, 31500)).toBe(true)
  expect(g.tick(40000)).toBe(false)
  expect(g.pauseDraw('b', 1, false, 40000)).toBe(true)
  expect(g.tick(41299)).toBe(false)
  expect(g.tick(41300)).toBe(true)
  expect(g.tick(42500)).toBe(true)
  expect(g.view('b').called).toHaveLength(2)
})
it('automatically runs ten rounds and a rematch without manual calls', () => {
  const g = new TombalaGame({
    autoDraw: true,
    drawSeconds: 2,
    autoMark: true,
    rotate: true,
  })
  g.join('a', 'Ada')
  g.addBot('a')
  g.start('a', 0)
  let now = 0
  for (let i = 0; i < 1900; i++) {
    const v = g.view('a')
    if (v.phase === 'finished') break
    expect(v.deadline).toBeGreaterThan(now)
    now = v.deadline
    expect(g.tick(now)).toBe(true)
  }
  expect(g.view('a').phase).toBe('finished')
  expect(g.start('a', now)).toBe(true)
  expect(g.view('a').paused).toBe(false)
  expect(g.view('a').rules.autoDraw).toBe(true)
})
