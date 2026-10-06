import { expect, it } from 'vitest'
import { createTeam } from './tactics'
import { assignRailPlayer } from './railAssignment'

it('assigns a same-side reserve without moving the marker and rejects wrong-side drops', () => {
  const players = [
    ...createTeam('home', '4-3-3'),
    ...createTeam('away', '4-4-2'),
  ]
  const members = [{ id: 1, name: 'Reserve', number: 18, position: 'Defender' }]
  const next = assignRailPlayer(players, 'home-2', 'home', 1, members)
  expect(next.find((p) => p.id === 'home-2')).toEqual({
    ...players[1],
    name: 'Reserve',
    squadId: 1,
    custom: undefined,
  })
  expect(assignRailPlayer(players, 'away-2', 'home', 1, members)).toEqual(
    players,
  )
  expect(assignRailPlayer(next, 'home-3', 'home', 1, members)).toEqual(next)
})
